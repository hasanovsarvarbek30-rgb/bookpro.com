import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import AdmZip from 'adm-zip';
import { PDFParse } from 'pdf-parse';
import { dbClient, logAuditAsync } from './db-adapter.js';
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  createRateLimiter,
  hashPassword,
  isValidEmail,
  sanitizeText,
  sha256,
  signJwt,
  verifyJwt,
  verifyPassword
} from './security.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '../public');
const PORT = Number(process.env.PORT || 3080);

const app = express();
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'"]
      }
    }
  })
);
app.use(express.json({ limit: '250kb' }));
app.use(cookieParser());

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: 'Too many authentication attempts. Please try again in a few minutes.'
});

const supportLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Too many support requests. Please wait a moment.'
});

function getClientIp(req) {
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

function parseJsonField(val, fallback = []) {
  if (val == null) return fallback;
  if (typeof val === 'string') {
    try { return JSON.parse(val); } catch { return fallback; }
  }
  return val;
}

function setSessionCookie(res, token) {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_TTL_MS,
    path: '/'
  });
}

function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/'
  });
}

async function attachAuth(req, _res, next) {
  try {
    const token = req.cookies?.[SESSION_COOKIE_NAME];
    if (!token) {
      req.user = null;
      return next();
    }
    const payload = verifyJwt(token);
    if (!payload || !payload.sub) {
      req.user = null;
      return next();
    }
    const tokenHash = sha256(token);
    const nowIso = new Date().toISOString();
    const row = await dbClient.get(
      `SELECT u.id, u.full_name, u.email, u.role, u.preferred_lang, u.daily_goal_minutes, u.streak_days, u.is_active, u.created_at, u.last_login_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ? AND u.is_active = TRUE`,
      [tokenHash, nowIso]
    );
    req.user = row || null;
    req.sessionTokenHash = row ? tokenHash : null;
    next();
  } catch (err) {
    next(err);
  }
}

function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (!['admin', 'moderator'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Administrator or moderator access required.' });
  }
  next();
}

app.use(attachAuth);

function formatPublicUser(u) {
  if (!u) return null;
  return {
    id: Number(u.id),
    fullName: u.full_name,
    email: u.email,
    role: u.role,
    preferredLang: u.preferred_lang,
    dailyGoalMinutes: u.daily_goal_minutes,
    streakDays: u.streak_days,
    isActive: Boolean(u.is_active),
    createdAt: u.created_at,
    lastLoginAt: u.last_login_at
  };
}

async function createSessionForUser(req, res, user) {
  const token = signJwt({ sub: Number(user.id), role: user.role });
  const tokenHash = sha256(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS).toISOString();
  await dbClient.run(
    'INSERT INTO sessions (user_id, token_hash, ip_address, user_agent, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [user.id, tokenHash, getClientIp(req), sanitizeText(req.headers['user-agent'] || '', 200), expiresAt, now.toISOString()]
  );
  setSessionCookie(res, token);
}

// ---------- HEALTH ----------
app.get('/api/health', async (_req, res) => {
  const usersCount = Number((await dbClient.get('SELECT COUNT(*) AS cnt FROM users')).cnt);
  const booksCount = Number((await dbClient.get('SELECT COUNT(*) AS cnt FROM books')).cnt);
  res.json({
    status: 'ok',
    database: dbClient.isPostgres ? 'supabase-postgres' : 'sqlite',
    usersCount,
    booksCount
  });
});

// ---------- AUTH ----------
app.post('/api/auth/register', authLimiter, async (req, res) => {
  const fullName = sanitizeText(req.body?.fullName, 80);
  const email = sanitizeText(req.body?.email, 160).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const preferredLang = ['uz', 'uz-cyrl', 'ru', 'en'].includes(req.body?.preferredLang)
    ? req.body.preferredLang
    : 'uz';

  if (fullName.length < 2) {
    return res.status(400).json({ error: 'Full name must be at least 2 characters.' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  if (password.length < 6 || password.length > 128) {
    return res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
  }

  const existing = await dbClient.get('SELECT id FROM users WHERE email = ?', [email]);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const now = new Date().toISOString();
  const passwordHash = hashPassword(password);
  const result = await dbClient.run(
    `INSERT INTO users (full_name, email, password_hash, role, preferred_lang, daily_goal_minutes, streak_days, is_active, created_at, last_login_at)
     VALUES (?, ?, ?, 'user', ?, 30, 1, TRUE, ?, ?)`,
    [fullName, email, passwordHash, preferredLang, now, now]
  );

  const user = await dbClient.get('SELECT * FROM users WHERE id = ?', [result.lastInsertRowid]);
  await createSessionForUser(req, res, user);
  await logAuditAsync(user.id, 'USER_REGISTERED', `Registered ${email}`, getClientIp(req));

  res.status(201).json({ user: formatPublicUser(user) });
});

app.post('/api/auth/login', authLimiter, async (req, res) => {
  const email = sanitizeText(req.body?.email, 160).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!isValidEmail(email) || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = await dbClient.get('SELECT * FROM users WHERE email = ?', [email]);
  if (!user || !verifyPassword(password, user.password_hash)) {
    await logAuditAsync(user?.id ?? null, 'LOGIN_FAILED', `Failed login for ${email}`, getClientIp(req));
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  if (!user.is_active) {
    await logAuditAsync(user.id, 'LOGIN_BLOCKED', `Suspended account login attempt: ${email}`, getClientIp(req));
    return res.status(403).json({ error: 'This account has been suspended by an administrator.' });
  }

  const now = new Date().toISOString();
  await dbClient.run('UPDATE users SET last_login_at = ? WHERE id = ?', [now, user.id]);
  const updated = await dbClient.get('SELECT * FROM users WHERE id = ?', [user.id]);
  await createSessionForUser(req, res, updated);
  await logAuditAsync(updated.id, 'LOGIN_SUCCESS', `Logged in (${updated.role})`, getClientIp(req));

  res.json({ user: formatPublicUser(updated) });
});

app.post('/api/auth/logout', async (req, res) => {
  if (req.sessionTokenHash) {
    await dbClient.run('DELETE FROM sessions WHERE token_hash = ?', [req.sessionTokenHash]);
  }
  if (req.user) {
    await logAuditAsync(req.user.id, 'LOGOUT', 'User logged out', getClientIp(req));
  }
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.get('/api/auth/me', async (req, res) => {
  if (!req.user) {
    return res.json({ user: null });
  }
  const today = new Date().toISOString().slice(0, 10);
  const row = await dbClient.get(
    'SELECT COALESCE(SUM(minutes), 0) AS total FROM reading_logs WHERE user_id = ? AND logged_date = ?',
    [req.user.id, today]
  );

  res.json({
    user: {
      ...formatPublicUser(req.user),
      todayMinutes: Number(row?.total || 0)
    }
  });
});

app.patch('/api/auth/preferences', requireAuth, async (req, res) => {
  const lang = req.body?.preferredLang;
  const goal = Number(req.body?.dailyGoalMinutes);
  const updates = [];
  const params = [];

  if (['uz', 'uz-cyrl', 'ru', 'en'].includes(lang)) {
    updates.push('preferred_lang = ?');
    params.push(lang);
  }
  if (Number.isInteger(goal) && goal >= 5 && goal <= 240) {
    updates.push('daily_goal_minutes = ?');
    params.push(goal);
  }
  if (updates.length === 0) {
    return res.status(400).json({ error: 'No valid preference fields provided.' });
  }
  params.push(req.user.id);
  await dbClient.run(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);
  const updated = await dbClient.get('SELECT * FROM users WHERE id = ?', [req.user.id]);
  res.json({ user: formatPublicUser(updated) });
});

// ---------- BOOKS & LIBRARY ----------
function mapBookRow(b, shelfMap = null, includeQuizAnswers = false) {
  const questions = parseJsonField(b.questions_json, []).map((q) =>
    includeQuizAnswers ? q : { q: q.q, options: q.options }
  );
  const flashcards = parseJsonField(b.flashcards_json, []);
  const id = Number(b.id);
  const shelf = shelfMap ? shelfMap.get(id) : null;
  return {
    id,
    slug: b.slug,
    title: b.title,
    author: b.author,
    narrator: b.narrator,
    genre: b.genre,
    language: b.language,
    isPremium: Boolean(b.is_premium),
    isBestseller: Boolean(b.is_bestseller),
    isNew: Boolean(b.is_new),
    rating: Number(b.rating),
    duration: b.duration,
    readersCount: b.readers_count,
    ageRating: b.age_rating,
    coverUrl: b.cover_url || null,
    ebookUrl: b.ebook_url || null,
    coverGradient: b.cover_gradient,
    coverAccent: b.cover_accent,
    synopsis: b.synopsis,
    sampleText: b.sample_text,
    questionsCount: questions.length,
    questions,
    flashcards,
    shelfStatus: shelf?.status || null,
    progressPercent: shelf?.progress_percent || 0
  };
}

app.get('/api/books', async (req, res) => {
  const q = sanitizeText(req.query.q || '', 100).toLowerCase();
  const genre = sanitizeText(req.query.genre || '', 60);
  const language = sanitizeText(req.query.language || '', 60);
  const filter = sanitizeText(req.query.filter || '', 30);

  const conditions = ["status = 'published'"];
  const params = [];

  if (q) {
    conditions.push('(LOWER(title) LIKE ? OR LOWER(author) LIKE ? OR LOWER(genre) LIKE ?)');
    const like = `%${q}%`;
    params.push(like, like, like);
  }
  if (genre && genre !== 'all') {
    conditions.push('genre = ?');
    params.push(genre);
  }
  if (language && language !== 'all') {
    conditions.push('language = ?');
    params.push(language);
  }
  if (filter === 'bestseller') conditions.push('is_bestseller = TRUE');
  if (filter === 'premium') conditions.push('is_premium = TRUE');
  if (filter === 'new') conditions.push('is_new = TRUE');

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = await dbClient.all(`SELECT * FROM books ${where} ORDER BY is_bestseller DESC, id ASC`, params);

  let shelfMap = null;
  if (req.user) {
    const shelfRows = await dbClient.all('SELECT book_id, status, progress_percent FROM user_books WHERE user_id = ?', [req.user.id]);
    shelfMap = new Map(shelfRows.map((r) => [Number(r.book_id), r]));
  }

  res.json({ books: rows.map((b) => mapBookRow(b, shelfMap, false)) });
});

app.get('/api/books/:idOrSlug', async (req, res) => {
  const param = sanitizeText(req.params.idOrSlug, 100);
  const row = /^\d+$/.test(param)
    ? await dbClient.get('SELECT * FROM books WHERE id = ?', [Number(param)])
    : await dbClient.get('SELECT * FROM books WHERE slug = ?', [param]);

  if (!row) {
    return res.status(404).json({ error: 'Book not found.' });
  }
  let shelfMap = null;
  if (req.user) {
    const shelf = await dbClient.get(
      'SELECT book_id, status, progress_percent FROM user_books WHERE user_id = ? AND book_id = ?',
      [req.user.id, row.id]
    );
    if (shelf) shelfMap = new Map([[Number(shelf.book_id), shelf]]);
  }
  const chapters = await dbClient.all(
    'SELECT id, chapter_number, title, audio_url, duration_seconds FROM audio_chapters WHERE book_id = ? ORDER BY chapter_number ASC',
    [row.id]
  );
  res.json({ book: { ...mapBookRow(row, shelfMap, false), chapters } });
});

// ---------- MUTOLAAXONA (SHELF) ----------
app.get('/api/shelf', requireAuth, async (req, res) => {
  const rows = await dbClient.all(
    `SELECT ub.status AS shelf_status, ub.progress_percent, ub.updated_at, b.*
     FROM user_books ub
     JOIN books b ON b.id = ub.book_id
     WHERE ub.user_id = ?
     ORDER BY ub.updated_at DESC`,
    [req.user.id]
  );

  const items = rows.map((r) => ({
    ...mapBookRow(r, new Map([[Number(r.id), { status: r.shelf_status, progress_percent: r.progress_percent }]]), false),
    updatedAt: r.updated_at
  }));
  res.json({ items });
});

app.post('/api/shelf', requireAuth, async (req, res) => {
  const bookId = Number(req.body?.bookId);
  const status = req.body?.status;
  const progress = Math.min(100, Math.max(0, Number(req.body?.progressPercent ?? (status === 'finished' ? 100 : status === 'reading' ? 25 : 0))));

  if (!Number.isInteger(bookId) || !['reading', 'planned', 'finished'].includes(status)) {
    return res.status(400).json({ error: 'Valid bookId and status (reading, planned, finished) are required.' });
  }

  const book = await dbClient.get('SELECT id FROM books WHERE id = ?', [bookId]);
  if (!book) return res.status(404).json({ error: 'Book not found.' });

  const now = new Date().toISOString();
  await dbClient.run(
    `INSERT INTO user_books (user_id, book_id, status, progress_percent, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(user_id, book_id) DO UPDATE SET status = excluded.status, progress_percent = excluded.progress_percent, updated_at = excluded.updated_at`,
    [req.user.id, bookId, status, progress, now]
  );

  res.json({ ok: true, bookId, status, progressPercent: progress });
});

app.delete('/api/shelf/:bookId', requireAuth, async (req, res) => {
  const bookId = Number(req.params.bookId);
  if (!Number.isInteger(bookId)) return res.status(400).json({ error: 'Invalid bookId.' });
  await dbClient.run('DELETE FROM user_books WHERE user_id = ? AND book_id = ?', [req.user.id, bookId]);
  res.json({ ok: true });
});

// ---------- MARRA & ARENA LEADERBOARD ----------
app.get('/api/marra', async (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  let userStats = null;
  if (req.user) {
    const todayRow = await dbClient.get(
      'SELECT COALESCE(SUM(minutes), 0) AS total FROM reading_logs WHERE user_id = ? AND logged_date = ?',
      [req.user.id, today]
    );
    const totalRow = await dbClient.get(
      'SELECT COALESCE(SUM(minutes), 0) AS total FROM reading_logs WHERE user_id = ?',
      [req.user.id]
    );
    userStats = {
      todayMinutes: Number(todayRow?.total || 0),
      totalMinutes: Number(totalRow?.total || 0),
      dailyGoalMinutes: req.user.daily_goal_minutes,
      streakDays: req.user.streak_days
    };
  }

  const bookId = req.query.bookId ? Number(req.query.bookId) : null;
  const leaderboard = await dbClient.all(
    `SELECT er.id, u.full_name AS reader_name, b.title AS book_title, b.id AS book_id,
            er.score, er.total_questions, er.accuracy, er.duration_seconds, er.verified, er.created_at
     FROM exam_results er
     JOIN users u ON u.id = er.user_id
     JOIN books b ON b.id = er.book_id
     ${bookId ? 'WHERE er.book_id = ?' : ''}
     ORDER BY er.accuracy DESC, er.duration_seconds ASC, er.created_at DESC
     LIMIT 20`,
    bookId ? [bookId] : []
  );

  res.json({ userStats, leaderboard });
});

app.post('/api/marra/log', requireAuth, async (req, res) => {
  const minutes = Number(req.body?.minutes);
  const bookId = req.body?.bookId ? Number(req.body.bookId) : null;
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 180) {
    return res.status(400).json({ error: 'Minutes must be an integer between 1 and 180.' });
  }
  const now = new Date().toISOString();
  const today = now.slice(0, 10);

  await dbClient.run(
    'INSERT INTO reading_logs (user_id, book_id, minutes, logged_date, created_at) VALUES (?, ?, ?, ?, ?)',
    [req.user.id, bookId, minutes, today, now]
  );

  const row = await dbClient.get(
    'SELECT COALESCE(SUM(minutes), 0) AS total FROM reading_logs WHERE user_id = ? AND logged_date = ?',
    [req.user.id, today]
  );

  res.status(201).json({ todayMinutes: Number(row?.total || 0), dailyGoalMinutes: req.user.daily_goal_minutes });
});

// ---------- PROCTORED ARENA EXAM ----------
app.post('/api/exams/submit', requireAuth, async (req, res) => {
  const bookId = Number(req.body?.bookId);
  const answers = Array.isArray(req.body?.answers) ? req.body.answers : [];
  const durationSeconds = Math.max(1, Math.min(3600, Math.round(Number(req.body?.durationSeconds || 30))));
  const cheatWarnings = Math.max(0, Math.min(50, Math.round(Number(req.body?.cheatWarnings || 0))));

  const book = await dbClient.get('SELECT id, title, questions_json FROM books WHERE id = ?', [bookId]);
  if (!book) return res.status(404).json({ error: 'Book not found.' });

  const questions = parseJsonField(book.questions_json, []);
  if (questions.length === 0) {
    return res.status(400).json({ error: 'No exam questions available for this book.' });
  }

  let score = 0;
  questions.forEach((q, idx) => {
    if (answers[idx] === q.answer) score += 1;
  });

  const totalQuestions = questions.length;
  const accuracy = Math.round((score / totalQuestions) * 100);
  const verified = cheatWarnings <= 1;
  const now = new Date().toISOString();

  await dbClient.run(
    `INSERT INTO exam_results (user_id, book_id, score, total_questions, accuracy, duration_seconds, cheat_warnings, verified, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, bookId, score, totalQuestions, accuracy, durationSeconds, cheatWarnings, dbClient.isPostgres ? verified : (verified ? 1 : 0), now]
  );

  await logAuditAsync(
    req.user.id,
    'EXAM_SUBMITTED',
    `Book #${bookId} (${book.title}): ${score}/${totalQuestions} (${accuracy}%), warnings=${cheatWarnings}`,
    getClientIp(req)
  );

  res.status(201).json({
    score,
    totalQuestions,
    accuracy,
    durationSeconds,
    cheatWarnings,
    verified
  });
});

// ---------- DAVRA (COMMUNITY) ----------
app.get('/api/davra', async (req, res) => {
  const bookId = req.query.bookId ? Number(req.query.bookId) : null;
  const rows = await dbClient.all(
    `SELECT dp.id, dp.content, dp.created_at, dp.book_id,
            u.full_name AS author_name, u.role AS author_role,
            b.title AS book_title, b.slug AS book_slug,
            (SELECT COUNT(*) FROM davra_likes dl WHERE dl.post_id = dp.id) AS likes_count
     FROM davra_posts dp
     JOIN users u ON u.id = dp.user_id
     LEFT JOIN books b ON b.id = dp.book_id
     ${bookId ? 'WHERE dp.book_id = ?' : ''}
     ORDER BY dp.created_at DESC
     LIMIT 50`,
    bookId ? [bookId] : []
  );

  let likedSet = new Set();
  if (req.user) {
    const likes = await dbClient.all('SELECT post_id FROM davra_likes WHERE user_id = ?', [req.user.id]);
    likedSet = new Set(likes.map((l) => Number(l.post_id)));
  }

  res.json({
    posts: rows.map((r) => ({
      id: Number(r.id),
      content: r.content,
      createdAt: r.created_at,
      bookId: r.book_id,
      bookTitle: r.book_title,
      bookSlug: r.book_slug,
      authorName: r.author_name,
      authorRole: r.author_role,
      likesCount: Number(r.likes_count),
      likedByMe: likedSet.has(Number(r.id))
    }))
  });
});

app.post('/api/davra', requireAuth, async (req, res) => {
  const content = sanitizeText(req.body?.content, 500);
  const bookId = req.body?.bookId ? Number(req.body.bookId) : null;
  if (content.length < 5) {
    return res.status(400).json({ error: 'Reflection must be at least 5 characters.' });
  }
  const now = new Date().toISOString();
  const result = await dbClient.run(
    'INSERT INTO davra_posts (user_id, book_id, content, created_at) VALUES (?, ?, ?, ?)',
    [req.user.id, bookId, content, now]
  );

  res.status(201).json({ id: result.lastInsertRowid });
});

app.post('/api/davra/:id/like', requireAuth, async (req, res) => {
  const postId = Number(req.params.id);
  if (!Number.isInteger(postId)) return res.status(400).json({ error: 'Invalid post ID.' });

  const existing = await dbClient.get('SELECT id FROM davra_likes WHERE post_id = ? AND user_id = ?', [postId, req.user.id]);
  if (existing) {
    await dbClient.run('DELETE FROM davra_likes WHERE id = ?', [existing.id]);
  } else {
    await dbClient.run('INSERT INTO davra_likes (post_id, user_id) VALUES (?, ?)', [postId, req.user.id]);
  }
  const row = await dbClient.get('SELECT COUNT(*) AS cnt FROM davra_likes WHERE post_id = ?', [postId]);
  res.json({ liked: !existing, likesCount: Number(row.cnt) });
});

// ---------- OROM (AUDIO REFLECTIONS) ----------
app.get('/api/orom', async (req, res) => {
  const mood = sanitizeText(req.query.mood || '', 40);
  const rows = await dbClient.all(
    `SELECT o.id, o.mood, o.title, o.duration_label, o.transcript, o.created_at, o.book_id,
            u.full_name AS speaker_name, b.title AS book_title
     FROM orom_reflections o
     JOIN users u ON u.id = o.user_id
     LEFT JOIN books b ON b.id = o.book_id
     ${mood && mood !== 'all' ? 'WHERE o.mood = ?' : ''}
     ORDER BY o.created_at DESC
     LIMIT 40`,
    mood && mood !== 'all' ? [mood] : []
  );
  res.json({ reflections: rows });
});

app.post('/api/orom', requireAuth, async (req, res) => {
  const title = sanitizeText(req.body?.title, 120);
  const mood = ['Ilhom', 'Falsafa', 'Tarix', 'Diqqat'].includes(req.body?.mood) ? req.body.mood : 'Ilhom';
  const transcript = sanitizeText(req.body?.transcript, 600);
  const bookId = req.body?.bookId ? Number(req.body.bookId) : null;

  if (title.length < 3 || transcript.length < 10) {
    return res.status(400).json({ error: 'Please provide a title and reflection text.' });
  }
  const now = new Date().toISOString();
  const result = await dbClient.run(
    'INSERT INTO orom_reflections (user_id, book_id, mood, title, duration_label, transcript, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [req.user.id, bookId, mood, title, '01:30', transcript, now]
  );

  res.status(201).json({ id: result.lastInsertRowid });
});

// ---------- SUPPORT ----------
app.post('/api/support', supportLimiter, async (req, res) => {
  const name = sanitizeText(req.body?.name, 80);
  const email = sanitizeText(req.body?.email, 160).toLowerCase();
  const subject = sanitizeText(req.body?.subject, 140);
  const message = sanitizeText(req.body?.message, 1500);

  if (name.length < 2 || !isValidEmail(email) || subject.length < 3 || message.length < 5) {
    return res.status(400).json({ error: 'Please fill in all support ticket fields accurately.' });
  }

  const now = new Date().toISOString();
  const result = await dbClient.run(
    'INSERT INTO support_tickets (user_id, name, email, subject, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [req.user?.id ?? null, name, email, subject, message, 'open', now]
  );

  await logAuditAsync(req.user?.id ?? null, 'SUPPORT_TICKET', `Ticket #${result.lastInsertRowid}: ${subject}`, getClientIp(req));
  res.status(201).json({ id: result.lastInsertRowid, message: 'Support ticket saved to SQL database.' });
});

// ---------- ADMIN DASHBOARD (PROTECTED: admin & moderator) ----------
app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
  const totalUsers = Number((await dbClient.get('SELECT COUNT(*) AS cnt FROM users')).cnt);
  const activeVipUsers = Number(
    (await dbClient.get("SELECT COUNT(*) AS cnt FROM users WHERE is_vip = TRUE AND (vip_expires_at IS NULL OR vip_expires_at > ?)", [new Date().toISOString()])).cnt
  );
  const totalPublishedBooks = Number((await dbClient.get("SELECT COUNT(*) AS cnt FROM books WHERE status = 'published'")).cnt);
  const pendingPayments = Number((await dbClient.get("SELECT COUNT(*) AS cnt FROM payment_requests WHERE status = 'pending'")).cnt);

  const recentPayments = await dbClient.all(
    `SELECT pr.id, pr.plan_type, pr.amount_uzs, pr.status, pr.created_at, u.full_name, u.email, u.telegram_handle
     FROM payment_requests pr
     JOIN users u ON u.id = pr.user_id
     ORDER BY pr.created_at DESC
     LIMIT 5`
  );

  const recentUsers = await dbClient.all(
    `SELECT id, full_name, email, telegram_handle, role, is_vip, created_at
     FROM users
     ORDER BY created_at DESC
     LIMIT 5`
  );

  res.json({
    overview: { totalUsers, activeVipUsers, totalPublishedBooks, pendingPayments },
    recentPayments,
    recentUsers
  });
});

// Upload media
const UPLOADS_DIR = path.join(PUBLIC_DIR, 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

async function extractBookTextFromBuffer(ext, buf) {
  if (ext === '.txt') {
    return buf.toString('utf8').replace(/\r\n/g, '\n').trim();
  }
  if (ext === '.pdf') {
    const parser = new PDFParse({ data: new Uint8Array(buf) });
    try {
      const res = await parser.getText();
      return (res?.text || '').replace(/\r\n/g, '\n').trim();
    } finally {
      await parser.destroy().catch(() => {});
    }
  }
  if (ext === '.epub') {
    const zip = new AdmZip(buf);
    const entries = zip
      .getEntries()
      .filter((e) => !e.isDirectory && /\.(xhtml|html|htm)$/i.test(e.entryName))
      .sort((a, b) => a.entryName.localeCompare(b.entryName));
    const chunks = [];
    for (const entry of entries) {
      const html = entry.getData().toString('utf8');
      const text = html
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<\/(p|div|h[1-6]|li|br|tr)>/gi, '\n')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
      if (text.length > 20) chunks.push(text);
    }
    return chunks.join('\n\n');
  }
  return '';
}

app.post('/api/admin/upload', express.json({ limit: '45mb' }), requireAdmin, async (req, res) => {
  const rawName = sanitizeText(req.body?.filename || 'file.bin', 120);
  const contentBase64 = typeof req.body?.contentBase64 === 'string' ? req.body.contentBase64 : '';
  const match = contentBase64.match(/^data:([^;]+);base64,(.+)$/) || [null, 'application/octet-stream', contentBase64];
  const ext = path.extname(rawName).toLowerCase();
  const allowedExts = ['.png', '.jpg', '.jpeg', '.webp', '.svg', '.epub', '.pdf', '.txt', '.mp3', '.m4a'];
  if (!allowedExts.includes(ext)) {
    return res.status(400).json({ error: `Unsupported file type (${ext || 'unknown'}).` });
  }
  const safeBase = path.basename(rawName, ext).replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 48) || 'media';
  const finalName = `${safeBase}-${Date.now().toString(36)}${ext}`;
  const buf = Buffer.from(match[2], 'base64');
  if (buf.length > 30 * 1024 * 1024) {
    return res.status(400).json({ error: 'File exceeds 30 MB limit.' });
  }
  fs.writeFileSync(path.join(UPLOADS_DIR, finalName), buf);

  let extractedText = '';
  if (['.txt', '.pdf', '.epub'].includes(ext)) {
    try {
      extractedText = await extractBookTextFromBuffer(ext, buf);
    } catch (err) {
      console.error('Book text extraction warning:', err.message);
    }
  }

  res.status(201).json({
    url: `/uploads/${finalName}`,
    filename: finalName,
    extractedText: extractedText.slice(0, 2_000_000),
    charCount: extractedText.length
  });
});

// Tab 2: Books & Content Manager
app.get('/api/admin/books', requireAdmin, async (req, res) => {
  const q = sanitizeText(req.query.q || '', 100).toLowerCase();
  const langCode = sanitizeText(req.query.language || '', 10).toUpperCase();
  const status = sanitizeText(req.query.status || '', 20).toLowerCase();

  const conds = [];
  const params = [];
  if (q) {
    conds.push('(LOWER(title) LIKE ? OR LOWER(author) LIKE ?)');
    params.push(`%${q}%`, `%${q}%`);
  }
  if (['UZ', 'RU', 'EN'].includes(langCode)) {
    conds.push('lang_code = ?');
    params.push(langCode);
  }
  if (['draft', 'published'].includes(status)) {
    conds.push('status = ?');
    params.push(status);
  }
  const where = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
  const books = await dbClient.all(`SELECT * FROM books ${where} ORDER BY id DESC`, params);
  const chapters = await dbClient.all('SELECT * FROM audio_chapters ORDER BY chapter_number ASC');
  const chByBook = new Map();
  for (const ch of chapters) {
    const bid = Number(ch.book_id);
    if (!chByBook.has(bid)) chByBook.set(bid, []);
    chByBook.get(bid).push(ch);
  }

  res.json({
    books: books.map((b) => ({
      id: Number(b.id),
      slug: b.slug,
      title: b.title,
      author: b.author,
      synopsis: b.synopsis,
      sampleText: b.sample_text,
      genre: b.genre,
      language: b.language,
      langCode: b.lang_code,
      releaseYear: b.release_year,
      coverUrl: b.cover_url,
      ebookUrl: b.ebook_url,
      status: b.status,
      isPremium: Boolean(b.is_premium),
      isFeatured: Boolean(b.is_featured),
      chapters: chByBook.get(Number(b.id)) || []
    }))
  });
});

app.post('/api/admin/books', requireAdmin, async (req, res) => {
  const title = sanitizeText(req.body?.title, 120);
  const author = sanitizeText(req.body?.author, 100);
  const synopsis = sanitizeText(req.body?.synopsis, 1200);
  const rawFullText = typeof req.body?.fullText === 'string' ? req.body.fullText.trim() : '';
  const sampleText = rawFullText ? rawFullText.slice(0, 2_000_000) : synopsis;
  const genre = sanitizeText(req.body?.genre || 'Badiiy adabiyot', 60);
  const langCode = ['UZ', 'RU', 'EN'].includes(req.body?.langCode) ? req.body.langCode : 'UZ';
  const language = langCode === 'EN' ? 'English' : langCode === 'RU' ? 'Русский' : "O'zbekcha";
  const releaseYear = Number(req.body?.releaseYear || 2024);
  const coverUrl = sanitizeText(req.body?.coverUrl || '', 300) || null;
  const ebookUrl = sanitizeText(req.body?.ebookUrl || '', 300) || null;
  const status = ['draft', 'published'].includes(req.body?.status) ? req.body.status : 'draft';
  const isPremium = Boolean(req.body?.isPremium);
  const isFeatured = Boolean(req.body?.isFeatured);
  const chapters = Array.isArray(req.body?.chapters) ? req.body.chapters : [];

  if (title.length < 2 || author.length < 2 || synopsis.length < 10) {
    return res.status(400).json({ error: 'Title, author, and description (min 10 chars) are required.' });
  }

  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString(36);
  const now = new Date().toISOString();

  const result = await dbClient.run(
    `INSERT INTO books (
      slug, title, author, narrator, genre, language, lang_code, release_year, cover_url, ebook_url,
      status, is_premium, is_featured, is_bestseller, is_new, rating, duration, readers_count, age_rating,
      cover_gradient, cover_accent, synopsis, sample_text, questions_json, flashcards_json, created_at
    ) VALUES (?, ?, ?, 'BookPro Studio', ?, ?, ?, ?, ?, ?, ?, ?, ?, FALSE, TRUE, 4.9, '08:30:00', '1.0K', '12+', 'linear-gradient(145deg, #1E293B 0%, #EA580C 100%)', '#FDBA74', ?, ?, '[]', '[]', ?)`,
    [
      slug, title, author, genre, language, langCode, releaseYear, coverUrl, ebookUrl,
      status,
      dbClient.isPostgres ? isPremium : (isPremium ? 1 : 0),
      dbClient.isPostgres ? isFeatured : (isFeatured ? 1 : 0),
      synopsis, sampleText, now
    ]
  );

  const bookId = result.lastInsertRowid;
  for (let idx = 0; idx < chapters.length; idx++) {
    const ch = chapters[idx];
    const chTitle = sanitizeText(ch.title, 120);
    const chUrl = sanitizeText(ch.audioUrl || ch.audio_url || '/uploads/sample.mp3', 300);
    if (chTitle) {
      await dbClient.run(
        'INSERT INTO audio_chapters (book_id, chapter_number, title, audio_url, duration_seconds, created_at) VALUES (?, ?, ?, ?, 0, ?)',
        [bookId, Number(ch.chapterNumber || idx + 1), chTitle, chUrl, now]
      );
    }
  }

  await logAuditAsync(req.user.id, 'ADMIN_BOOK_CREATED', `Created book #${bookId}: ${title} (${status})`, getClientIp(req));
  res.status(201).json({ id: bookId, slug });
});

app.put('/api/admin/books/:id', requireAdmin, async (req, res) => {
  const bookId = Number(req.params.id);
  if (!Number.isInteger(bookId)) return res.status(400).json({ error: 'Invalid book ID.' });
  const existing = await dbClient.get('SELECT id FROM books WHERE id = ?', [bookId]);
  if (!existing) return res.status(404).json({ error: 'Book not found.' });

  const title = sanitizeText(req.body?.title, 120);
  const author = sanitizeText(req.body?.author, 100);
  const synopsis = sanitizeText(req.body?.synopsis, 1200);
  const rawFullText = typeof req.body?.fullText === 'string' ? req.body.fullText.trim() : '';
  const sampleText = rawFullText ? rawFullText.slice(0, 2_000_000) : null;
  const genre = sanitizeText(req.body?.genre || 'Badiiy adabiyot', 60);
  const langCode = ['UZ', 'RU', 'EN'].includes(req.body?.langCode) ? req.body.langCode : 'UZ';
  const language = langCode === 'EN' ? 'English' : langCode === 'RU' ? 'Русский' : "O'zbekcha";
  const releaseYear = Number(req.body?.releaseYear || 2024);
  const coverUrl = sanitizeText(req.body?.coverUrl || '', 300) || null;
  const ebookUrl = sanitizeText(req.body?.ebookUrl || '', 300) || null;
  const status = ['draft', 'published'].includes(req.body?.status) ? req.body.status : 'draft';
  const isPremium = Boolean(req.body?.isPremium);
  const isFeatured = Boolean(req.body?.isFeatured);
  const chapters = Array.isArray(req.body?.chapters) ? req.body.chapters : [];

  if (title.length < 2 || author.length < 2 || synopsis.length < 10) {
    return res.status(400).json({ error: 'Title, author, and description are required.' });
  }

  await dbClient.run(
    `UPDATE books SET title=?, author=?, synopsis=?, sample_text=COALESCE(?, sample_text), genre=?, language=?, lang_code=?, release_year=?,
     cover_url=COALESCE(?, cover_url), ebook_url=COALESCE(?, ebook_url), status=?, is_premium=?, is_featured=? WHERE id=?`,
    [
      title, author, synopsis, sampleText, genre, language, langCode, releaseYear, coverUrl, ebookUrl, status,
      dbClient.isPostgres ? isPremium : (isPremium ? 1 : 0),
      dbClient.isPostgres ? isFeatured : (isFeatured ? 1 : 0),
      bookId
    ]
  );

  await dbClient.run('DELETE FROM audio_chapters WHERE book_id = ?', [bookId]);
  const now = new Date().toISOString();
  for (let idx = 0; idx < chapters.length; idx++) {
    const ch = chapters[idx];
    const chTitle = sanitizeText(ch.title, 120);
    const chUrl = sanitizeText(ch.audioUrl || ch.audio_url || '/uploads/sample.mp3', 300);
    if (chTitle) {
      await dbClient.run(
        'INSERT INTO audio_chapters (book_id, chapter_number, title, audio_url, duration_seconds, created_at) VALUES (?, ?, ?, ?, 0, ?)',
        [bookId, Number(ch.chapterNumber || idx + 1), chTitle, chUrl, now]
      );
    }
  }

  await logAuditAsync(req.user.id, 'ADMIN_BOOK_UPDATED', `Updated book #${bookId}: ${title}`, getClientIp(req));
  res.json({ ok: true });
});

app.patch('/api/admin/books/:id/unpublish', requireAdmin, async (req, res) => {
  const bookId = Number(req.params.id);
  if (!Number.isInteger(bookId)) return res.status(400).json({ error: 'Invalid book ID.' });
  await dbClient.run("UPDATE books SET status = 'draft', is_featured = FALSE WHERE id = ?", [bookId]);
  await logAuditAsync(req.user.id, 'ADMIN_BOOK_UNPUBLISHED', `Emergency unpublish book #${bookId}`, getClientIp(req));
  res.json({ ok: true });
});

app.delete('/api/admin/books/:id', requireAdmin, async (req, res) => {
  const bookId = Number(req.params.id);
  if (!Number.isInteger(bookId)) return res.status(400).json({ error: 'Invalid book ID.' });
  await dbClient.run('DELETE FROM books WHERE id = ?', [bookId]);
  await logAuditAsync(req.user.id, 'ADMIN_BOOK_DELETED', `Deleted book #${bookId}`, getClientIp(req));
  res.json({ ok: true });
});

// Tab 3: Payment & VIP Approval Queue
app.get('/api/admin/payments', requireAdmin, async (_req, res) => {
  const payments = await dbClient.all(
    `SELECT pr.*, u.full_name, u.email, u.telegram_handle, u.is_vip, u.vip_expires_at
     FROM payment_requests pr
     JOIN users u ON u.id = pr.user_id
     ORDER BY CASE pr.status WHEN 'pending' THEN 0 ELSE 1 END, pr.created_at DESC`
  );
  res.json({ payments });
});

app.post('/api/admin/payments/:id/approve', requireAdmin, async (req, res) => {
  const payId = Number(req.params.id);
  const pay = await dbClient.get('SELECT * FROM payment_requests WHERE id = ?', [payId]);
  if (!pay) return res.status(404).json({ error: 'Payment request not found.' });

  const now = new Date();
  const expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
  await dbClient.run(
    "UPDATE payment_requests SET status = 'approved', reviewed_by = ?, reviewed_at = ? WHERE id = ?",
    [req.user.id, now.toISOString(), payId]
  );
  await dbClient.run('UPDATE users SET is_vip = TRUE, vip_expires_at = ? WHERE id = ?', [expiresAt, pay.user_id]);

  await logAuditAsync(req.user.id, 'PAYMENT_APPROVED', `Approved payment #${payId} (+30d VIP for user #${pay.user_id})`, getClientIp(req));
  res.json({ ok: true, vipExpiresAt: expiresAt });
});

app.post('/api/admin/payments/:id/reject', requireAdmin, async (req, res) => {
  const payId = Number(req.params.id);
  const reason = sanitizeText(req.body?.reason || '', 240);
  if (reason.length < 3) {
    return res.status(400).json({ error: 'Please provide a rejection reason (min 3 chars).' });
  }
  const now = new Date().toISOString();
  await dbClient.run(
    "UPDATE payment_requests SET status = 'rejected', rejection_reason = ?, reviewed_by = ?, reviewed_at = ? WHERE id = ?",
    [reason, req.user.id, now, payId]
  );
  await logAuditAsync(req.user.id, 'PAYMENT_REJECTED', `Rejected payment #${payId}: ${reason}`, getClientIp(req));
  res.json({ ok: true });
});

app.get('/api/admin/users/search', requireAdmin, async (req, res) => {
  const q = sanitizeText(req.query.q || '', 100).toLowerCase();
  const rows = await dbClient.all(
    `SELECT id, full_name, email, telegram_handle, role, is_vip, vip_expires_at, is_active
     FROM users
     WHERE LOWER(email) LIKE ? OR LOWER(COALESCE(telegram_handle, '')) LIKE ? OR LOWER(full_name) LIKE ?
     ORDER BY id DESC LIMIT 20`,
    [`%${q}%`, `%${q}%`, `%${q}%`]
  );
  res.json({ users: rows });
});

app.patch('/api/admin/users/:id/vip', requireAdmin, async (req, res) => {
  const userId = Number(req.params.id);
  const action = req.body?.action;
  const user = await dbClient.get('SELECT id, email, vip_expires_at FROM users WHERE id = ?', [userId]);
  if (!user) return res.status(404).json({ error: 'User not found.' });

  if (action === 'revoke') {
    await dbClient.run('UPDATE users SET is_vip = FALSE, vip_expires_at = NULL WHERE id = ?', [userId]);
    await logAuditAsync(req.user.id, 'VIP_REVOKED', `Revoked VIP for ${user.email}`, getClientIp(req));
    return res.json({ ok: true, isVip: false, vipExpiresAt: null });
  }

  const baseDate =
    action === 'extend_30' && user.vip_expires_at && new Date(user.vip_expires_at) > new Date()
      ? new Date(user.vip_expires_at)
      : new Date();
  const nextExp = new Date(baseDate.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
  await dbClient.run('UPDATE users SET is_vip = TRUE, vip_expires_at = ? WHERE id = ?', [nextExp, userId]);
  await logAuditAsync(req.user.id, 'VIP_GRANTED', `${action} for ${user.email} until ${nextExp}`, getClientIp(req));
  res.json({ ok: true, isVip: true, vipExpiresAt: nextExp });
});

// Tab 4: Reading Marathons & Book Quizzes + Auto-Import
app.get('/api/admin/quizzes', requireAdmin, async (req, res) => {
  const bookId = Number(req.query.bookId);
  if (!Number.isInteger(bookId)) return res.json({ questions: [] });
  const rows = await dbClient.all('SELECT * FROM book_quizzes WHERE book_id = ? ORDER BY id ASC', [bookId]);
  res.json({
    questions: rows.map((q) => ({
      id: Number(q.id),
      bookId: Number(q.book_id),
      questionText: q.question_text,
      options: parseJsonField(q.options_json, []),
      correctOptionIndex: q.correct_option_index
    }))
  });
});

async function syncBookQuestionsJson(bookId) {
  const rows = await dbClient.all(
    'SELECT question_text, options_json, correct_option_index FROM book_quizzes WHERE book_id = ? ORDER BY id ASC',
    [bookId]
  );
  const packed = rows.map((r) => ({
    q: r.question_text,
    options: parseJsonField(r.options_json, []),
    answer: r.correct_option_index
  }));
  await dbClient.run('UPDATE books SET questions_json = ? WHERE id = ?', [JSON.stringify(packed), bookId]);
}

app.post('/api/admin/quizzes', requireAdmin, async (req, res) => {
  const bookId = Number(req.body?.bookId);
  const questionText = sanitizeText(req.body?.questionText, 300);
  const options = Array.isArray(req.body?.options) ? req.body.options.map((o) => sanitizeText(o, 140)) : [];
  const correctOptionIndex = Number(req.body?.correctOptionIndex);

  if (!Number.isInteger(bookId) || questionText.length < 4 || options.length !== 4 || options.some((o) => !o) || ![0, 1, 2, 3].includes(correctOptionIndex)) {
    return res.status(400).json({ error: 'Book, question text, 4 non-empty options, and correct option (0-3) are required.' });
  }
  const now = new Date().toISOString();
  const result = await dbClient.run(
    'INSERT INTO book_quizzes (book_id, question_text, options_json, correct_option_index, created_at) VALUES (?, ?, ?, ?, ?)',
    [bookId, questionText, JSON.stringify(options), correctOptionIndex, now]
  );
  await syncBookQuestionsJson(bookId);
  res.status(201).json({ id: result.lastInsertRowid });
});

app.delete('/api/admin/quizzes/:id', requireAdmin, async (req, res) => {
  const qid = Number(req.params.id);
  const row = await dbClient.get('SELECT book_id FROM book_quizzes WHERE id = ?', [qid]);
  if (!row) return res.status(404).json({ error: 'Question not found.' });
  await dbClient.run('DELETE FROM book_quizzes WHERE id = ?', [qid]);
  await syncBookQuestionsJson(row.book_id);
  res.json({ ok: true });
});

function normalizeCorrectIndex(val) {
  if (typeof val === 'number' && val >= 0 && val <= 3) return val;
  const s = String(val ?? '').trim().toUpperCase();
  if (['A', '0'].includes(s)) return 0;
  if (['B', '1'].includes(s)) return 1;
  if (['C', '2'].includes(s)) return 2;
  if (['D', '3', '4'].includes(s)) return 3;
  return 0;
}

function parseTestFileContent(filename, content) {
  const ext = path.extname(filename || '').toLowerCase();
  const parsed = [];

  if (ext === '.json') {
    const raw = JSON.parse(content);
    const list = Array.isArray(raw) ? raw : Array.isArray(raw?.questions) ? raw.questions : [];
    for (const item of list) {
      const q = sanitizeText(item.questionText || item.question || item.q || '', 300);
      const opts = Array.isArray(item.options)
        ? item.options.map((o) => sanitizeText(String(o), 140))
        : [item.optionA, item.optionB, item.optionC, item.optionD].map((o) => sanitizeText(String(o || ''), 140));
      while (opts.length < 4) opts.push('—');
      const idx = normalizeCorrectIndex(item.correctOptionIndex ?? item.correct ?? item.answer);
      if (q.length >= 3) parsed.push({ questionText: q, options: opts.slice(0, 4), correctOptionIndex: idx });
    }
    return parsed;
  }

  if (ext === '.csv') {
    const lines = content.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    for (let i = 0; i < lines.length; i++) {
      const cols = lines[i].split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map((c) => c.replace(/^"|"$/g, '').trim());
      if (i === 0 && cols[0]?.toLowerCase().includes('question')) continue;
      if (cols.length >= 5) {
        const q = sanitizeText(cols[0], 300);
        const opts = [cols[1], cols[2], cols[3], cols[4]].map((o) => sanitizeText(o || '—', 140));
        const idx = normalizeCorrectIndex(cols[5] ?? 'A');
        if (q.length >= 3) parsed.push({ questionText: q, options: opts, correctOptionIndex: idx });
      }
    }
    return parsed;
  }

  const blocks = content.trim().split(/\r?\n\s*\r?\n/);
  for (const block of blocks) {
    const lines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 3) continue;
    const qLine = lines[0].replace(/^(?:Q:|Savol:|\d+[.)]\s*)/i, '').trim();
    const opts = [];
    let correctIdx = 0;

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      const ansMatch = line.match(/^(?:Answer|Correct|Javob)\s*[:\-]\s*([A-D0-3])/i);
      if (ansMatch) {
        correctIdx = normalizeCorrectIndex(ansMatch[1]);
        continue;
      }
      const optMatch = line.match(/^(\*?)\s*([A-D])[.)]\s*(.+)$/i);
      if (optMatch) {
        if (optMatch[1] === '*') correctIdx = normalizeCorrectIndex(optMatch[2]);
        opts.push(sanitizeText(optMatch[3], 140));
      }
    }
    while (opts.length < 4) opts.push('—');
    if (qLine.length >= 3) {
      parsed.push({ questionText: sanitizeText(qLine, 300), options: opts.slice(0, 4), correctOptionIndex: correctIdx });
    }
  }
  return parsed;
}

app.post('/api/admin/quizzes/import', requireAdmin, async (req, res) => {
  const bookId = Number(req.body?.bookId);
  const filename = sanitizeText(req.body?.filename || 'test.txt', 120);
  const content = typeof req.body?.content === 'string' ? req.body.content : '';
  const replaceExisting = Boolean(req.body?.replaceExisting);

  if (!Number.isInteger(bookId) || !content.trim()) {
    return res.status(400).json({ error: 'Book ID and non-empty test file content are required.' });
  }
  const book = await dbClient.get('SELECT id, title FROM books WHERE id = ?', [bookId]);
  if (!book) return res.status(404).json({ error: 'Book not found.' });

  let parsed;
  try {
    parsed = parseTestFileContent(filename, content);
  } catch {
    return res.status(400).json({ error: 'Failed to parse test file. Please check JSON/CSV/TXT formatting.' });
  }

  if (parsed.length === 0) {
    return res.status(400).json({ error: 'No valid questions found in the uploaded file.' });
  }

  if (replaceExisting) {
    await dbClient.run('DELETE FROM book_quizzes WHERE book_id = ?', [bookId]);
  }

  const now = new Date().toISOString();
  for (const item of parsed) {
    await dbClient.run(
      'INSERT INTO book_quizzes (book_id, question_text, options_json, correct_option_index, created_at) VALUES (?, ?, ?, ?, ?)',
      [bookId, item.questionText, JSON.stringify(item.options), item.correctOptionIndex, now]
    );
  }
  await syncBookQuestionsJson(bookId);
  await logAuditAsync(req.user.id, 'QUIZ_IMPORTED', `Imported ${parsed.length} questions from ${filename} to book #${bookId}`, getClientIp(req));

  res.status(201).json({ importedCount: parsed.length });
});

app.get('/api/admin/leaderboard', requireAdmin, async (_req, res) => {
  const monthPrefix = new Date().toISOString().slice(0, 7);
  const rows = await dbClient.all(
    `SELECT u.id, u.full_name, u.email, u.telegram_handle, u.is_vip,
            COALESCE(SUM(CASE WHEN CAST(er.created_at AS TEXT) LIKE ? THEN er.score ELSE 0 END), 0) AS monthly_score,
            COALESCE(ROUND(AVG(CASE WHEN CAST(er.created_at AS TEXT) LIKE ? THEN er.accuracy ELSE NULL END)), 0) AS avg_accuracy,
            (SELECT COUNT(*) FROM user_books ub WHERE ub.user_id = u.id AND ub.status = 'finished') AS completed_books
     FROM users u
     LEFT JOIN exam_results er ON er.user_id = u.id
     GROUP BY u.id
     ORDER BY monthly_score DESC, completed_books DESC, avg_accuracy DESC
     LIMIT 25`,
    [`${monthPrefix}%`, `${monthPrefix}%`]
  );
  res.json({ month: monthPrefix, leaderboard: rows });
});

// ---------- STATIC FRONTEND & PROTECTED /admin ----------
app.use(express.static(PUBLIC_DIR));
app.get('/admin', (req, res) => {
  if (!req.user || !['admin', 'moderator'].includes(req.user.role)) {
    return res.redirect('/#login');
  }
  res.sendFile('admin.html', { root: PUBLIC_DIR });
});
app.get('/admin.html', (req, res) => {
  if (!req.user || !['admin', 'moderator'].includes(req.user.role)) {
    return res.redirect('/#login');
  }
  res.sendFile('admin.html', { root: PUBLIC_DIR });
});
app.get('/{*splat}', (_req, res) => {
  res.sendFile('index.html', { root: PUBLIC_DIR });
});

app.listen(PORT, () => {
  console.log(`BookPro server running on http://localhost:${PORT}`);
});
