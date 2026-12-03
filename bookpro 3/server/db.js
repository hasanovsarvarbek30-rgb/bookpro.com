import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashPassword } from './security.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');
fs.mkdirSync(DATA_DIR, { recursive: true });

export const DB_PATH = path.join(DATA_DIR, 'kitobpro.db');
export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user', 'admin')),
      preferred_lang TEXT NOT NULL DEFAULT 'uz',
      daily_goal_minutes INTEGER NOT NULL DEFAULT 30,
      streak_days INTEGER NOT NULL DEFAULT 1,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      last_login_at TEXT
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      ip_address TEXT,
      user_agent TEXT,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      narrator TEXT NOT NULL,
      genre TEXT NOT NULL,
      language TEXT NOT NULL,
      is_premium INTEGER NOT NULL DEFAULT 0,
      is_bestseller INTEGER NOT NULL DEFAULT 0,
      is_new INTEGER NOT NULL DEFAULT 0,
      rating REAL NOT NULL DEFAULT 4.8,
      duration TEXT NOT NULL,
      readers_count TEXT NOT NULL,
      age_rating TEXT NOT NULL DEFAULT '12+',
      cover_gradient TEXT NOT NULL,
      cover_accent TEXT NOT NULL,
      synopsis TEXT NOT NULL,
      sample_text TEXT NOT NULL,
      questions_json TEXT NOT NULL,
      flashcards_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
      status TEXT NOT NULL CHECK(status IN ('reading', 'planned', 'finished')),
      progress_percent INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      UNIQUE(user_id, book_id)
    );

    CREATE TABLE IF NOT EXISTS reading_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      book_id INTEGER REFERENCES books(id) ON DELETE SET NULL,
      minutes INTEGER NOT NULL,
      logged_date TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS exam_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
      score INTEGER NOT NULL,
      total_questions INTEGER NOT NULL,
      accuracy INTEGER NOT NULL,
      duration_seconds INTEGER NOT NULL,
      cheat_warnings INTEGER NOT NULL DEFAULT 0,
      verified INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS davra_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      book_id INTEGER REFERENCES books(id) ON DELETE SET NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS davra_likes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL REFERENCES davra_posts(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(post_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS orom_reflections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      book_id INTEGER REFERENCES books(id) ON DELETE SET NULL,
      mood TEXT NOT NULL,
      title TEXT NOT NULL,
      duration_label TEXT NOT NULL,
      transcript TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS support_tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'resolved')),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      action TEXT NOT NULL,
      details TEXT,
      ip_address TEXT,
      created_at TEXT NOT NULL
    );
  `);

  seedInitialData();
  migrateAdminSchema();
}

function ensureColumn(table, column, definition) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name);
  if (!cols.includes(column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition};`);
  }
}

function migrateAdminSchema() {
  // Extend users table for VIP & Telegram handle
  ensureColumn('users', 'telegram_handle', 'TEXT');
  ensureColumn('users', 'is_vip', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn('users', 'vip_expires_at', 'TEXT');

  // Extend books table for Draft/Published, Featured, Release Year, Media URLs, and UZ/RU/EN code
  ensureColumn('books', 'status', "TEXT NOT NULL DEFAULT 'published'");
  ensureColumn('books', 'is_featured', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn('books', 'release_year', 'INTEGER DEFAULT 2024');
  ensureColumn('books', 'cover_url', 'TEXT');
  ensureColumn('books', 'ebook_url', 'TEXT');
  ensureColumn('books', 'lang_code', "TEXT NOT NULL DEFAULT 'UZ'");

  // Sync lang_code and default cover_url for existing books
  db.exec(`
    UPDATE books SET lang_code = 'EN' WHERE language = 'English' AND lang_code = 'UZ';
    UPDATE books SET lang_code = 'RU' WHERE language LIKE '%Рус%' AND lang_code = 'UZ';
    UPDATE books SET is_featured = 1 WHERE id IN (1, 2, 3) AND is_featured = 0;
    UPDATE books SET cover_url = '/covers/' || slug || '.svg' WHERE cover_url IS NULL OR cover_url = '';
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS audio_chapters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
      chapter_number INTEGER NOT NULL,
      title TEXT NOT NULL,
      audio_url TEXT NOT NULL,
      duration_seconds INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payment_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      plan_type TEXT NOT NULL CHECK(plan_type IN ('Monthly VIP Supporter', 'Reading Marathon Pass')),
      amount_uzs INTEGER NOT NULL,
      receipt_url TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
      rejection_reason TEXT,
      reviewed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      reviewed_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS book_quizzes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
      question_text TEXT NOT NULL,
      options_json TEXT NOT NULL,
      correct_option_index INTEGER NOT NULL CHECK(correct_option_index BETWEEN 0 AND 3),
      created_at TEXT NOT NULL
    );
  `);

  const now = new Date().toISOString();

  // Seed sample audio_chapters if empty
  const chCount = db.prepare('SELECT COUNT(*) AS cnt FROM audio_chapters').get().cnt;
  if (chCount === 0) {
    const insCh = db.prepare(
      'INSERT INTO audio_chapters (book_id, chapter_number, title, audio_url, duration_seconds, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    );
    insCh.run(1, 1, '1-bob: Toshkent va Marg‘ilon', '/uploads/sample-ch1.mp3', 1420, now);
    insCh.run(1, 2, '2-bob: Karvonsaroy uchrashuvi', '/uploads/sample-ch2.mp3', 1680, now);
    insCh.run(2, 1, '1-qism: Bahor nafasi', '/uploads/sample-kecha-1.mp3', 1290, now);
  }

  // Seed sample payment_requests if empty (so Tab 3 has pending receipts ready to inspect/approve)
  const payCount = db.prepare('SELECT COUNT(*) AS cnt FROM payment_requests').get().cnt;
  if (payCount === 0) {
    db.prepare(`UPDATE users SET telegram_handle = '@dilnoza_reads', is_vip = 1, vip_expires_at = datetime('now', '+25 days') WHERE id = 2`).run();
    db.prepare(`UPDATE users SET telegram_handle = '@jasur_dev' WHERE id = 3`).run();
    db.prepare(`UPDATE users SET telegram_handle = '@madina_books' WHERE id = 4`).run();

    const makeReceiptSvg = (name, amount, card) => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="540" viewBox="0 0 420 540"><rect width="420" height="540" rx="20" fill="#f8fafc"/><rect x="24" y="24" width="372" height="492" rx="16" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/><circle cx="210" cy="86" r="28" fill="#10b981"/><path d="M198 86l8 8 16-16" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><text x="210" y="142" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="bold" fill="#0f172a">O'tkazma muvaffaqiyatli</text><text x="210" y="176" text-anchor="middle" font-family="sans-serif" font-size="26" font-weight="bold" fill="#ff6b00">${amount} UZS</text><line x1="48" y1="210" x2="372" y2="210" stroke="#e2e8f0"/><text x="48" y="248" font-family="sans-serif" font-size="14" fill="#64748b">Yuboruvchi:</text><text x="372" y="248" text-anchor="end" font-family="sans-serif" font-size="14" font-weight="bold" fill="#0f172a">${name}</text><text x="48" y="284" font-family="sans-serif" font-size="14" fill="#64748b">Karta:</text><text x="372" y="284" text-anchor="end" font-family="sans-serif" font-size="14" font-weight="bold" fill="#0f172a">${card}</text><text x="48" y="320" font-family="sans-serif" font-size="14" fill="#64748b">Qabul qiluvchi:</text><text x="372" y="320" text-anchor="end" font-family="sans-serif" font-size="14" font-weight="bold" fill="#0f172a">KitobPro × Mutolaa</text><rect x="48" y="365" width="324" height="72" rx="12" fill="#fff7ed"/><text x="210" y="407" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#c2410c">Karta o'tkazma cheki • Tasdiqlash kutilmoqda</text></svg>`;
      return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
    };

    const insPay = db.prepare(
      'INSERT INTO payment_requests (user_id, plan_type, amount_uzs, receipt_url, status, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    );
    insPay.run(3, 'Monthly VIP Supporter', 39000, makeReceiptSvg('Jasur Alimov', '39 000', '8600 •••• 4821'), 'pending', now);
    insPay.run(4, 'Reading Marathon Pass', 59000, makeReceiptSvg('Madina Rakhimova', '59 000', '9860 •••• 1904'), 'pending', now);
    insPay.run(2, 'Monthly VIP Supporter', 39000, makeReceiptSvg('Dilnoza Karimova', '39 000', '8600 •••• 7732'), 'approved', now);
  }

  // Sync book_quizzes from books.questions_json if empty
  const qzCount = db.prepare('SELECT COUNT(*) AS cnt FROM book_quizzes').get().cnt;
  if (qzCount === 0) {
    const books = db.prepare('SELECT id, questions_json FROM books').all();
    const insQuiz = db.prepare(
      'INSERT INTO book_quizzes (book_id, question_text, options_json, correct_option_index, created_at) VALUES (?, ?, ?, ?, ?)'
    );
    for (const b of books) {
      const qs = JSON.parse(b.questions_json || '[]');
      for (const q of qs) {
        const opts = [...(q.options || [])];
        while (opts.length < 4) opts.push('Boshqa javob');
        insQuiz.run(b.id, q.q, JSON.stringify(opts.slice(0, 4)), Number(q.answer || 0), now);
      }
    }
  }
}

export function logAudit(userId, action, details = '', ipAddress = '') {
  db.prepare(
    'INSERT INTO audit_logs (user_id, action, details, ip_address, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(userId ?? null, action, details, ipAddress, new Date().toISOString());
}

function seedInitialData() {
  const userCount = db.prepare('SELECT COUNT(*) AS cnt FROM users').get().cnt;
  const now = new Date().toISOString();
  const today = now.slice(0, 10);

  if (userCount === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (full_name, email, password_hash, role, preferred_lang, daily_goal_minutes, streak_days, is_active, created_at, last_login_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `);

    insertUser.run('Nodirbek Admin', 'admin@kitobpro.uz', hashPassword('Admin1234!'), 'admin', 'uz', 45, 14, now, now);
    insertUser.run('Dilnoza Karimova', 'dilnoza@kitobpro.uz', hashPassword('Reader123!'), 'user', 'uz', 30, 9, now, now);
    insertUser.run('Jasur Alimov', 'jasur@kitobpro.uz', hashPassword('Reader123!'), 'user', 'uz', 30, 5, now, now);
    insertUser.run('Madina Rakhimova', 'madina@kitobpro.uz', hashPassword('Reader123!'), 'user', 'ru', 20, 7, now, now);
  }

  const bookCount = db.prepare('SELECT COUNT(*) AS cnt FROM books').get().cnt;
  if (bookCount === 0) {
    const insertBook = db.prepare(`
      INSERT INTO books (
        slug, title, author, narrator, genre, language,
        is_premium, is_bestseller, is_new, rating, duration, readers_count, age_rating,
        cover_gradient, cover_accent, synopsis, sample_text, questions_json, flashcards_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const seedBooks = [
      {
        slug: 'otkan-kunlar',
        title: "O'tkan kunlar",
        author: 'Abdulla Qodiriy',
        narrator: 'Afzal Rafiqov',
        genre: 'Badiiy adabiyot',
        language: "O'zbekcha",
        is_premium: 0,
        is_bestseller: 1,
        is_new: 0,
        rating: 4.9,
        duration: '18:54:16',
        readers_count: '375.9K',
        age_rating: '16+',
        cover_gradient: 'linear-gradient(145deg, #2D1810 0%, #7C3F1D 55%, #C87941 100%)',
        cover_accent: '#F59E0B',
        synopsis: "O'zbek romanchiligining asoschisi Abdulla Qodiriyning XIX asr Turkiston hayoti, Otabek va Kumushbibining sadoqatli muhabbati hamda adolat uchun kurashi haqidagi shoh asari.",
        sample_text: "1264-inchi hijriy, dalv oyining o'n yettinchisi, qishki kunlarning biri, quyosh botqan, tevarakdan shom azoni eshitiladir... Marg'ilonning mashhur boylaridan Yusufbek hojining o'g'li Otabek karvonsaroy hujrasida o'ychan o'tirar edi. Tarixning bu og'ir burilish davrida inson qalbi faqat muhabbat va ma'rifat bilan tirik qoladi.",
        questions: [
          { q: "Otabekning otasi kim edi?", options: ['Yusufbek hoji', 'Mirzakarim qutidor', 'Homid', 'Oftob oyim'], answer: 0 },
          { q: "Kumushbibining vatani qaysi shahar?", options: ['Toshkent', 'Marg‘ilon', 'Buxoro', 'Samarqand'], answer: 1 },
          { q: "«O‘tkan kunlar» romani qaysi asr voqealarini tasvirlaydi?", options: ['XVIII asr', 'XIX asr', 'XX asr oxiri', 'XVI asr'], answer: 1 }
        ],
        flashcards: [
          { front: 'Otabek', back: "Toshkentlik ma'rifatparvar yigit, Yusufbek hojining o'g'li." },
          { front: 'Kumushbibi', back: "Marg'ilonlik Mirzakarim qutidorning qizi, sadoqat timsoli." },
          { front: 'Tarixiy fon', back: "XIX asr Qo'qon xonligi davridagi siyosiy va ijtimoiy ziddiyatlar." }
        ]
      },
      {
        slug: 'kecha-va-kunduz',
        title: 'Kecha va Kunduz',
        author: "Abdulhamid Cho'lpon",
        narrator: 'Dildora Rustamova',
        genre: 'Badiiy adabiyot',
        language: "O'zbekcha",
        is_premium: 1,
        is_bestseller: 1,
        is_new: 0,
        rating: 4.9,
        duration: '14:22:10',
        readers_count: '214.3K',
        age_rating: '16+',
        cover_gradient: 'linear-gradient(145deg, #1E1B4B 0%, #4338CA 60%, #818CF8 100%)',
        cover_accent: '#A5B4FC',
        synopsis: "Cho'lponning XX asr boshidagi jadidchilik g'oyalari, Zebi va Miryoqub taqdiri orqali milliy uyg'onish ruhini ochib beruvchi dilogiyasi.",
        sample_text: "Bahor keldi. Qish bo'yi qor va muz tagida ezilgan yer yuzi endi yangi nafas ola boshladi. Zebi ham o'zining beg'ubor orzulari bilan katta hayot ostonasida turardi...",
        questions: [
          { q: "«Kecha va Kunduz» asarining bosh qahramonlaridan biri kim?", options: ['Zebi', 'Anvar', 'Ra’no', 'Elmurod'], answer: 0 },
          { q: "Asar muallifi kim?", options: ['Abdulla Qahhor', 'Abdulhamid Cho‘lpon', 'Oybek', 'G‘afur G‘ulom'], answer: 1 },
          { q: "Asarda qaysi ijtimoiy harakat g‘oyalari aks etgan?", options: ['Jadidchilik', 'Romantizm', 'Futurizm', 'Realizm'], answer: 0 }
        ],
        flashcards: [
          { front: 'Zebi', back: "Asarning markaziy ayol qahramoni, erkinlik va baxtga intiluvchi qiz." },
          { front: 'Miryoqub', back: "O'zgarishlar davrida uyg'onish va ziddiyatlarni boshdan kechiruvchi obraz." }
        ]
      },
      {
        slug: 'ikki-eshik-orasi',
        title: 'Ikki Eshik Orasi',
        author: "O'tkir Hoshimov",
        narrator: 'Shuhrat Qayumov',
        genre: 'Badiiy adabiyot',
        language: "O'zbekcha",
        is_premium: 0,
        is_bestseller: 1,
        is_new: 0,
        rating: 4.9,
        duration: '19:40:00',
        readers_count: '298.1K',
        age_rating: '14+',
        cover_gradient: 'linear-gradient(145deg, #064E3B 0%, #047857 55%, #34D399 100%)',
        cover_accent: '#6EE7B7',
        synopsis: "Inson umrining ikki eshik — tug'ilish va o'lim orasidagi sinovlari, urush yillari sabri, mehr-oqibat va halollik haqida chuqur falsafiy roman.",
        sample_text: "Odam bolasi dunyoga kelar ekan, ikki eshik orasidan o'tadi. Birinchi eshik — tug'ilish, ikkinchisi — mangulik. Muhimi shu oraliqda qanday iz qoldirishdir.",
        questions: [
          { q: "«Ikki eshik orasi» romanida qaysi davr voqealari muhim o‘rin tutadi?", options: ['Ikkinchi jahon urushi yillari', 'Temuriylar davri', 'XXI asr', 'Antik davr'], answer: 0 },
          { q: "Roman muallifi kim?", options: ['Said Ahmad', 'O‘tkir Hoshimov', 'Pirimqul Qodirov', 'Tog‘ay Murod'], answer: 1 },
          { q: "Asardagi «ikki eshik» nimani anglatadi?", options: ['Shahar darvozalarini', 'Tug‘ilish va o‘limni', 'Maktab va uyni', 'Boylik va kambag‘allikni'], answer: 1 }
        ],
        flashcards: [
          { front: 'Muzaffar', back: "Urush davri bolaligini boshdan kechirgan asosiy hikoyachilardan biri." },
          { front: 'Qora amma', back: "Matonat, mehr va fidoyilik timsoli." }
        ]
      },
      {
        slug: 'jinoyat-va-jazo',
        title: 'Жиноят ва жазо',
        author: 'Фёдор Достоевский',
        narrator: 'Rustam Sa’dullayev',
        genre: 'Psixologiya',
        language: 'Ўзбекча (Кирилл)',
        is_premium: 1,
        is_bestseller: 1,
        is_new: 0,
        rating: 4.9,
        duration: '22:15:30',
        readers_count: '189.4K',
        age_rating: '16+',
        cover_gradient: 'linear-gradient(145deg, #18181B 0%, #3F3F46 55%, #DC2626 100%)',
        cover_accent: '#F87171',
        synopsis: "Raskolnikovning ruhiy iztiroblari, vijdon azobi va axloqiy qayta tug'ilishi haqidagi jahon adabiyotining eng buyuk psixologik romani.",
        sample_text: "Июль ойининг ниҳоятда иссиқ кунларидан бирида, кечга яқин бир йигит С. тор кўчасидаги ижарахонасидан чиқиб, секин ва иккиланган ҳолда К. кўприги томон йўл олди...",
        questions: [
          { q: "Романнинг бош қаҳрамони ким?", options: ['Родион Раскольников', 'Иван Карамазов', 'Лев Мышкин', 'Пьер Безухов'], answer: 0 },
          { q: "Воқеалар қайси шаҳарда кечади?", options: ['Москва', 'Санкт-Петербург', 'Киев', 'Қозон'], answer: 1 },
          { q: "Раскольниковга маънавий таянч бўлган қаҳрамон ким?", options: ['Соня Мармеладова', 'Наташа Ростова', 'Анна Каренина', 'Татьяна'], answer: 0 }
        ],
        flashcards: [
          { front: 'Раскольников', back: "«Ғайриоддий инсон» назариясини синаб, виждон азобига дуч келган талаба." },
          { front: 'Соня Мармеладова', back: "Меҳр, кечирим ва маънавий покланиш рамзи." }
        ]
      },
      {
        slug: 'little-prince',
        title: 'The Little Prince',
        author: 'Antoine de Saint-Exupéry',
        narrator: 'Claire Moreau',
        genre: 'Bolalarbop',
        language: 'English',
        is_premium: 0,
        is_bestseller: 1,
        is_new: 1,
        rating: 4.9,
        duration: '02:18:45',
        readers_count: '412.0K',
        age_rating: '6+',
        cover_gradient: 'linear-gradient(145deg, #0F172A 0%, #1D4ED8 55%, #FBBF24 100%)',
        cover_accent: '#FDE047',
        synopsis: "A timeless poetic fable about friendship, love, responsibility, and seeing with the heart rather than the eyes.",
        sample_text: "And now here is my secret, a very simple secret: It is only with the heart that one can see rightly; what is essential is invisible to the eye.",
        questions: [
          { q: "What planet does the Little Prince come from?", options: ['Asteroid B-612', 'Mars', 'Planet X-9', 'Saturn'], answer: 0 },
          { q: "Who teaches the Little Prince about taming and friendship?", options: ['The Fox', 'The King', 'The Lamplighter', 'The Geographer'], answer: 0 },
          { q: "What is essential, according to the Fox?", options: ['Invisible to the eye', 'Written in books', 'Measured in gold', 'Found in cities'], answer: 0 }
        ],
        flashcards: [
          { front: 'B-612', back: "The Little Prince's tiny home asteroid with three volcanoes and one Rose." },
          { front: 'Taming', back: 'Creating meaningful bonds and responsibility toward someone.' }
        ]
      },
      {
        slug: 'harry-potter-azkaban',
        title: 'Harry Potter and the Prisoner of Azkaban',
        author: 'J.K. Rowling',
        narrator: 'Stephen Fry',
        genre: 'Fantastika',
        language: 'English',
        is_premium: 1,
        is_bestseller: 0,
        is_new: 1,
        rating: 4.8,
        duration: '12:10:00',
        readers_count: '310.5K',
        age_rating: '12+',
        cover_gradient: 'linear-gradient(145deg, #31102F 0%, #6D28D9 60%, #38BDF8 100%)',
        cover_accent: '#7DD3FC',
        synopsis: "Harry's third year at Hogwarts brings Dementors, secrets of his parents' past, the Marauder's Map, and Sirius Black.",
        sample_text: "Happiness can be found, even in the darkest of times, if one only remembers to turn on the light.",
        questions: [
          { q: "What charm repels Dementors?", options: ['Expecto Patronum', 'Lumos Maxima', 'Expelliarmus', 'Alohomora'], answer: 0 },
          { q: "Who is the Prisoner of Azkaban?", options: ['Sirius Black', 'Severus Snape', 'Lucius Malfoy', 'Gilderoy Lockhart'], answer: 0 },
          { q: "What device lets Hermione attend multiple classes?", options: ['Time-Turner', 'Marauder’s Map', 'Invisibility Cloak', 'Pensieve'], answer: 0 }
        ],
        flashcards: [
          { front: 'Expecto Patronum', back: 'Advanced defensive charm conjuring a Patronus from a happy memory.' },
          { front: 'Marauder’s Map', back: 'Magical map showing every person inside Hogwarts.' }
        ]
      },
      {
        slug: 'puankare',
        title: 'Puankare',
        author: 'Javlon Jovliyev',
        narrator: 'Bobur Yo‘ldoshev',
        genre: 'Badiiy adabiyot',
        language: "O'zbekcha",
        is_premium: 1,
        is_bestseller: 1,
        is_new: 1,
        rating: 4.9,
        duration: '11:05:20',
        readers_count: '142.8K',
        age_rating: '16+',
        cover_gradient: 'linear-gradient(145deg, #7C2D12 0%, #EA580C 60%, #FDBA74 100%)',
        cover_accent: '#FED7AA',
        synopsis: "Ilm-fan, tasavvur, taqdir va inson ruhiyatining nozik chiziqlarini zamonaviy o'zbek nasri uslubida ochib beruvchi asar.",
        sample_text: "Har bir insonning ichida hali isbotlanmagan bir teorema yashaydi. Uni yechish uchun esa avvalo o'zingga rost gapirishni o'rganishing kerak.",
        questions: [
          { q: "«Puankare» asari muallifi kim?", options: ['Javlon Jovliyev', 'Isajon Sulton', 'Nazar Eshonqul', 'Xurshid Do‘stmuhammad'], answer: 0 },
          { q: "Asar qaysi yo‘nalishga mansub?", options: ['Zamonaviy badiiy nasr', 'Doston', 'Ilmiy lug‘at', 'Sayohatnoma'], answer: 0 }
        ],
        flashcards: [
          { front: 'Puankare gipotezasi', back: "Asardagi asosiy falsafiy metafora: murakkab shakldagi qalbning asl mohiyatiga qaytishi." }
        ]
      },
      {
        slug: 'atomic-habits',
        title: 'Atom odatlar',
        author: 'James Clear',
        narrator: 'Jamshid Karimov',
        genre: 'Shaxsiy rivojlanish',
        language: "O'zbekcha",
        is_premium: 1,
        is_bestseller: 1,
        is_new: 1,
        rating: 4.9,
        duration: '07:45:00',
        readers_count: '267.4K',
        age_rating: '12+',
        cover_gradient: 'linear-gradient(145deg, #1E293B 0%, #0F766E 60%, #F59E0B 100%)',
        cover_accent: '#FBBF24',
        synopsis: "Har kuni 1% yaxshilanish orqali katta natijalarga erishish, yomon odatlarni yo'qotish va tizimli o'sish qo'llanmasi.",
        sample_text: "Siz maqsadlaringiz darajasiga ko'tarilmaysiz — siz tizimlaringiz darajasiga tushasiz. Kichik odatlar vaqt o'tishi bilan mo'jiza yaratadi.",
        questions: [
          { q: "«Atom odatlar» kitobida har kuni necha foiz yaxshilanish tavsiya etiladi?", options: ['1%', '10%', '25%', '50%'], answer: 0 },
          { q: "Odat halqasining 4 bosqichidan birinchisi nima?", options: ['Ishora (Cue)', 'Mukofot', 'Natija', 'Tahlil'], answer: 0 }
        ],
        flashcards: [
          { front: '1% qoidasi', back: "Har kuni 1% yaxshilanish yil oxirida 37 barobar o'sish beradi." },
          { front: '4 qonun', back: "Aniq qiling, jozibali qiling, oson qiling, qoniqarli qiling." }
        ]
      },
      {
        slug: 'yulduzli-tunlar',
        title: 'Yulduzli tunlar',
        author: 'Pirimqul Qodirov',
        narrator: 'Erkin Komilov',
        genre: 'Tarix',
        language: "O'zbekcha",
        is_premium: 0,
        is_bestseller: 0,
        is_new: 0,
        rating: 4.9,
        duration: '21:12:40',
        readers_count: '195.2K',
        age_rating: '14+',
        cover_gradient: 'linear-gradient(145deg, #0C1445 0%, #1E3A8A 60%, #D97706 100%)',
        cover_accent: '#FCD34D',
        synopsis: "Zahiriddin Muhammad Boburning bolaligi, Andijon va Samarqand uchun kurashlari hamda buyuk saltanat bunyod etishi haqidagi tarixiy roman.",
        sample_text: "Yulduzli tunlar bag'rida yosh Bobur osmonga boqib, ilm, adolat va yurt taqdiri haqida o'ylardi.",
        questions: [
          { q: "«Yulduzli tunlar» romani qaysi tarixiy shaxs haqida?", options: ['Zahiriddin Muhammad Bobur', 'Amir Temur', 'Mirzo Ulug‘bek', 'Alisher Navoiy'], answer: 0 },
          { q: "Asar muallifi kim?", options: ['Pirimqul Qodirov', 'Odil Yoqubov', 'Mirkarim Osim', 'Oybek'], answer: 0 }
        ],
        flashcards: [
          { front: 'Bobur', back: "Shoir, sarkarda, «Boburnoma» muallifi va davlat arbobi." }
        ]
      },
      {
        slug: 'pul-oqimi',
        title: 'Pul va iqtisodiy tafakkur',
        author: 'Morgan Housel',
        narrator: 'Sardorbek Azizov',
        genre: 'Biznes',
        language: "O'zbekcha",
        is_premium: 1,
        is_bestseller: 0,
        is_new: 1,
        rating: 4.8,
        duration: '06:30:00',
        readers_count: '118.0K',
        age_rating: '14+',
        cover_gradient: 'linear-gradient(145deg, #14532D 0%, #15803D 55%, #84CC16 100%)',
        cover_accent: '#BEF264',
        synopsis: "Boylik, sarmoya va moliyaviy qarorlar ortidagi psixologiya haqida amaliy va sodda tilda yozilgan qo'llanma.",
        sample_text: "Moliyaviy muvaffaqiyat bu aniq fan emas — bu ko'proq sizning xulq-atvoringiz va sabringizga bog'liq yumshoq ko'nikmadir.",
        questions: [
          { q: "Kitobning asosiy g‘oyasi nimaga qaratilgan?", options: ['Moliyaviy xulq-atvor va sabrga', 'Tez boyish sirlariga', 'Kriptovalyuta savdosiga', 'Soliq qonunlariga'], answer: 0 }
        ],
        flashcards: [
          { front: 'Murakkab foiz', back: "Vaqt va sabr orqali kichik jamg'armalarning ulkan kapitalga aylanishi." }
        ]
      }
    ];

    for (const b of seedBooks) {
      insertBook.run(
        b.slug,
        b.title,
        b.author,
        b.narrator,
        b.genre,
        b.language,
        b.is_premium,
        b.is_bestseller,
        b.is_new,
        b.rating,
        b.duration,
        b.readers_count,
        b.age_rating,
        b.cover_gradient,
        b.cover_accent,
        b.synopsis,
        b.sample_text,
        JSON.stringify(b.questions),
        JSON.stringify(b.flashcards),
        now
      );
    }
  }

  // Seed sample user_books, reading_logs, exam_results, davra_posts, orom_reflections if empty
  const shelfCount = db.prepare('SELECT COUNT(*) AS cnt FROM user_books').get().cnt;
  if (shelfCount === 0) {
    db.prepare(`INSERT INTO user_books (user_id, book_id, status, progress_percent, updated_at) VALUES (2, 1, 'reading', 64, ?)`).run(now);
    db.prepare(`INSERT INTO user_books (user_id, book_id, status, progress_percent, updated_at) VALUES (2, 2, 'planned', 0, ?)`).run(now);
    db.prepare(`INSERT INTO user_books (user_id, book_id, status, progress_percent, updated_at) VALUES (2, 5, 'finished', 100, ?)`).run(now);
    db.prepare(`INSERT INTO user_books (user_id, book_id, status, progress_percent, updated_at) VALUES (3, 3, 'reading', 42, ?)`).run(now);
  }

  const logCount = db.prepare('SELECT COUNT(*) AS cnt FROM reading_logs').get().cnt;
  if (logCount === 0) {
    db.prepare(`INSERT INTO reading_logs (user_id, book_id, minutes, logged_date, created_at) VALUES (1, 1, 35, ?, ?)`).run(today, now);
    db.prepare(`INSERT INTO reading_logs (user_id, book_id, minutes, logged_date, created_at) VALUES (2, 1, 28, ?, ?)`).run(today, now);
    db.prepare(`INSERT INTO reading_logs (user_id, book_id, minutes, logged_date, created_at) VALUES (3, 3, 17, ?, ?)`).run(today, now);
  }

  const examCount = db.prepare('SELECT COUNT(*) AS cnt FROM exam_results').get().cnt;
  if (examCount === 0) {
    db.prepare(`INSERT INTO exam_results (user_id, book_id, score, total_questions, accuracy, duration_seconds, cheat_warnings, verified, created_at) VALUES (2, 1, 3, 3, 100, 48, 0, 1, ?)`).run(now);
    db.prepare(`INSERT INTO exam_results (user_id, book_id, score, total_questions, accuracy, duration_seconds, cheat_warnings, verified, created_at) VALUES (3, 5, 3, 3, 100, 54, 0, 1, ?)`).run(now);
    db.prepare(`INSERT INTO exam_results (user_id, book_id, score, total_questions, accuracy, duration_seconds, cheat_warnings, verified, created_at) VALUES (4, 4, 2, 3, 67, 65, 0, 1, ?)`).run(now);
  }

  const postCount = db.prepare('SELECT COUNT(*) AS cnt FROM davra_posts').get().cnt;
  if (postCount === 0) {
    db.prepare(`INSERT INTO davra_posts (user_id, book_id, content, created_at) VALUES (2, 1, '«O''tkan kunlar»ni har safar qayta o''qiganimda Otabekning sabri va ma''rifatparvarligi meni hayratga soladi.', ?)`).run(now);
    db.prepare(`INSERT INTO davra_posts (user_id, book_id, content, created_at) VALUES (3, 5, 'It is only with the heart that one can see rightly; what is essential is invisible to the eye. — Eng sevimli iqtibosim!', ?)`).run(now);
    db.prepare(`INSERT INTO davra_posts (user_id, book_id, content, created_at) VALUES (4, 8, 'Har kuni 1% yaxshilanish qoidasi menga 30 daqiqalik mutolaa odatini shakllantirishga yordam berdi.', ?)`).run(now);
  }

  const oromCount = db.prepare('SELECT COUNT(*) AS cnt FROM orom_reflections').get().cnt;
  if (oromCount === 0) {
    db.prepare(`INSERT INTO orom_reflections (user_id, book_id, mood, title, duration_label, transcript, created_at) VALUES (2, 1, 'Ilhom', 'Kumush va Otabek maktublaridagi nafislik', '01:45', 'Abdulla Qodiriy uslubidagi sokinlik va badiiy tasvir kuchi inson qalbini tinchlantiradi.', ?)`).run(now);
    db.prepare(`INSERT INTO orom_reflections (user_id, book_id, mood, title, duration_label, transcript, created_at) VALUES (3, 5, 'Falsafa', 'Ko''z bilan emas, qalb bilan ko''rish', '02:10', 'Kichkina Shahzoda kattalar unutib qo''ygan samimiyat va mas''uliyatni eslatadi.', ?)`).run(now);
    db.prepare(`INSERT INTO orom_reflections (user_id, book_id, mood, title, duration_label, transcript, created_at) VALUES (4, 3, 'Tarix', 'Ikki eshik orasidagi sabr', '02:35', 'O''tkir Hoshimov qahramonlari og''ir sinovlarda ham insoniylikni saqlab qolishadi.', ?)`).run(now);
  }
}
