const I18N = {
  uz: {
    nav_home: 'Asosiy',
    nav_library: 'Kutubxona',
    nav_shelf: 'Mutolaaxona',
    nav_orom: 'Orom',
    nav_marra: 'Marra',
    nav_davra: 'Davra',
    nav_authors: 'Mualliflar',
    login_btn: 'Kirish',
    register_btn: 'Ro‘yxatdan o‘tish',
    account_btn: 'Akkaunt',
    support_btn: 'Yordam markazi',
    footer_platform: 'Platforma',
    footer_community: 'Hamjamiyat',
    footer_desc: 'O‘qing. Tinglang. Fikrlang. SQL bazasi va Anti-Cheat Arena bilan himoyalangan zamonaviy kutubxona.',
    hero_badge: 'Yangi avlod raqamli kutubxonasi',
    hero_title: 'Mutolaa zavqini kashf eting',
    hero_subtitle: 'O‘qing. Tinglang. Fikrlang. Eng yaxshi kitoblar, Tovushbezak audio va Anti-Cheat Arena imtihonlari doim yoningizda.',
    hero_cta: 'Mutolaani boshlash',
    hero_cta_sec: 'Kutubxonani ko‘rish',
    bestsellers: 'Bestsellerlar',
    premium_title: 'Premium kitoblar',
    premium_sub: 'Sara asarlar va eksklyuziv audio kutubxona',
    top_books: 'Top kitoblar',
    genres_title: 'Ruknlar',
    authors_title: 'Mualliflar',
    daily: 'Kunlik',
    weekly: 'Haftalik',
    monthly: 'Oylik'
  },
  'uz-cyrl': {
    nav_home: 'Асосий',
    nav_library: 'Кутубхона',
    nav_shelf: 'Мутолаахона',
    nav_orom: 'Ором',
    nav_marra: 'Марра',
    nav_davra: 'Давра',
    nav_authors: 'Муаллифлар',
    login_btn: 'Кириш',
    register_btn: 'Рўйхатдан ўтиш',
    account_btn: 'Аккаунт',
    support_btn: 'Ёрдам маркази',
    footer_platform: 'Платформа',
    footer_community: 'Ҳамжамият',
    footer_desc: 'Ўқинг. Тингланг. Фикрланг. SQL базаси ва Anti-Cheat Arena билан ҳимояланган замонавий кутубхона.',
    hero_badge: 'Янги авлод рақамли кутубхонаси',
    hero_title: 'Мутолаа завқини кашф этинг',
    hero_subtitle: 'Ўқинг. Тингланг. Фикрланг. Энг яхши китоблар, Товушбезак аудио ва Anti-Cheat Arena имтиҳонлари доим ёнингизда.',
    hero_cta: 'Мутолаани бошлаш',
    hero_cta_sec: 'Кутубхонани кўриш',
    bestsellers: 'Бестселлерлар',
    premium_title: 'Премиум китоблар',
    premium_sub: 'Сара асарлар ва эксклюзив аудио кутубхона',
    top_books: 'Топ китоблар',
    genres_title: 'Рукнлар',
    authors_title: 'Муаллифлар',
    daily: 'Кунлик',
    weekly: 'Ҳафталик',
    monthly: 'Ойлик'
  },
  ru: {
    nav_home: 'Главная',
    nav_library: 'Библиотека',
    nav_shelf: 'Моя полка',
    nav_orom: 'Ором',
    nav_marra: 'Марра',
    nav_davra: 'Давра',
    nav_authors: 'Авторы',
    login_btn: 'Войти',
    register_btn: 'Регистрация',
    account_btn: 'Аккаунт',
    support_btn: 'Поддержка',
    footer_platform: 'Платформа',
    footer_community: 'Сообщество',
    footer_desc: 'Читайте. Слушайте. Размышляйте. Современная библиотека с защищённой SQL базой и Anti-Cheat ареной.',
    hero_badge: 'Цифровая библиотека нового поколения',
    hero_title: 'Откройте удовольствие от чтения',
    hero_subtitle: 'Читайте. Слушайте. Размышляйте. Лучшие книги, аудиокниги и честные экзамены всегда с вами.',
    hero_cta: 'Начать чтение',
    hero_cta_sec: 'Открыть каталог',
    bestsellers: 'Бестселлеры',
    premium_title: 'Премиум книги',
    premium_sub: 'Избранная классика и эксклюзивные аудиокниги',
    top_books: 'Топ книги',
    genres_title: 'Жанры',
    authors_title: 'Авторы',
    daily: 'За день',
    weekly: 'За неделю',
    monthly: 'За месяц'
  },
  en: {
    nav_home: 'Home',
    nav_library: 'Library',
    nav_shelf: 'Mutolaaxona',
    nav_orom: 'Orom Audio',
    nav_marra: 'Marra',
    nav_davra: 'Davra',
    nav_authors: 'Authors',
    login_btn: 'Log in',
    register_btn: 'Sign up',
    account_btn: 'Account',
    support_btn: 'Support',
    footer_platform: 'Platform',
    footer_community: 'Community',
    footer_desc: 'Read. Listen. Reflect. A modern digital library backed by a secure SQL database and Anti-Cheat Arena.',
    hero_badge: 'Next-gen digital library',
    hero_title: 'Discover the joy of reading',
    hero_subtitle: 'Read. Listen. Reflect. Curated e-books, narrated audiobooks, flashcards, and verified exams in one place.',
    hero_cta: 'Start Reading',
    hero_cta_sec: 'Explore Library',
    bestsellers: 'Bestsellers',
    premium_title: 'Premium Books',
    premium_sub: 'Curated bestsellers & exclusive audio editions',
    top_books: 'Top Books',
    genres_title: 'Categories',
    authors_title: 'Authors',
    daily: 'Daily',
    weekly: 'Weekly',
    monthly: 'Monthly'
  }
};

const state = {
  lang: localStorage.getItem('kp_lang') || 'uz',
  theme: localStorage.getItem('kp_theme') || 'light',
  view: 'home',
  user: null,
  books: [],
  topPeriod: 'daily',
  libraryFilter: { q: '', genre: 'all', language: 'all' },
  shelfTab: 'reading',
  oromMood: 'all',
  ambientMode: 'off',
  adminTab: 'users',
  adminSearch: ''
};

let ambientCtx = null;
let ambientNode = null;

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function t(key) {
  return I18N[state.lang]?.[key] || I18N.uz[key] || key;
}

function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === state.lang);
  });
}

function showToast(message, type = 'info') {
  const root = document.getElementById('toastRoot');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  root.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

async function api(url, options = {}) {
  const res = await fetch(url, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

function openModal(html) {
  const root = document.getElementById('modalRoot');
  root.innerHTML = `<div class="modal-box"><button class="modal-close" id="modalCloseBtn" aria-label="Close">✕</button>${html}</div>`;
  root.classList.remove('hidden');
  document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
  root.onclick = (e) => {
    if (e.target === root) closeModal();
  };
}

function closeModal() {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  const root = document.getElementById('modalRoot');
  root.classList.add('hidden');
  root.innerHTML = '';
}

function updateHeaderAuth() {
  const slot = document.getElementById('authHeaderSlot');
  const adminNav = document.getElementById('navAdminBtn');

  if (state.user) {
    adminNav.classList.toggle('hidden', !['admin', 'moderator'].includes(state.user.role));
    const initials = state.user.fullName
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    slot.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;">
        <button class="user-pill" id="profilePillBtn">
          <span class="user-avatar">${escapeHtml(initials)}</span>
          <span>${escapeHtml(state.user.fullName.split(' ')[0])}</span>
        </button>
        <button class="btn btn-secondary btn-sm" id="logoutBtn">Chiqish</button>
      </div>
    `;
    document.getElementById('profilePillBtn').onclick = () => openProfileModal();
    document.getElementById('logoutBtn').onclick = handleLogout;
  } else {
    adminNav.classList.add('hidden');
    slot.innerHTML = `
      <button class="btn btn-secondary btn-sm" id="openAuthBtn">${escapeHtml(t('login_btn'))}</button>
      <button class="btn btn-primary btn-sm" id="openRegBtn">${escapeHtml(t('register_btn'))}</button>
    `;
    document.getElementById('openAuthBtn').onclick = () => openAuthModal('login');
    document.getElementById('openRegBtn').onclick = () => openAuthModal('register');
  }
}

async function handleLogout() {
  await api('/api/auth/logout', { method: 'POST' });
  state.user = null;
  updateHeaderAuth();
  if (state.view === 'admin') navigate('home');
  else renderCurrentView();
  showToast('Tizimdan chiqildi');
}

function setActiveNav(view) {
  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.classList.toggle('active', el.dataset.nav === view);
  });
}

function navigate(view) {
  if (view === 'admin') {
    if (!['admin', 'moderator'].includes(state.user?.role)) {
      showToast('Admin paneliga kirish uchun admin sifatida kiring', 'error');
      openAuthModal('login');
      return;
    }
    window.location.href = '/admin';
    return;
  }
  state.view = view;
  window.location.hash = view;
  setActiveNav(view);
  renderCurrentView();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderBookCard(book) {
  return `
    <article class="book-card" data-book-id="${book.id}">
      <div class="book-cover" style="background:${escapeHtml(book.coverGradient)};padding:0;">
        ${book.coverUrl ? `<img src="${escapeHtml(book.coverUrl)}" alt="${escapeHtml(book.title)}" style="width:100%;height:100%;object-fit:cover;display:block;" />` : ''}
        <div class="book-cover-top" style="position:absolute;top:10px;left:10px;right:10px;">
          <span class="cover-pill">${escapeHtml(book.genre)}</span>
          ${book.isPremium ? '<span class="crown-badge">👑 PRO</span>' : ''}
        </div>
      </div>
      <div class="book-meta-title">${escapeHtml(book.title)}</div>
      <div class="book-meta-author">${escapeHtml(book.author)}</div>
      <div class="book-format-pill">
        <span>🎧 ${escapeHtml(book.duration.slice(0, 5))}</span>
        <span>•</span>
        <span>⭐ ${book.rating}</span>
      </div>
    </article>
  `;
}

function attachBookCardClicks(container) {
  container.querySelectorAll('[data-book-id]').forEach((card) => {
    card.addEventListener('click', () => openBookModal(Number(card.dataset.bookId)));
  });
}

// ---------- HOME VIEW ----------
function renderHome(main) {
  const heroBooks = state.books.slice(0, 3);
  const bestsellers = state.books.filter((b) => b.isBestseller);
  const premiums = state.books.filter((b) => b.isPremium);
  const topBooks =
    state.topPeriod === 'daily'
      ? state.books.slice(0, 6)
      : state.topPeriod === 'weekly'
      ? [...state.books].reverse().slice(0, 6)
      : state.books.slice(2, 8);
  const genres = [...new Set(state.books.map((b) => b.genre))];

  const authorsMap = new Map();
  for (const b of state.books) {
    authorsMap.set(b.author, (authorsMap.get(b.author) || 0) + 1);
  }
  const authors = [...authorsMap.entries()];

  main.innerHTML = `
    <div class="container">
      <section class="hero-card">
        <span class="hero-badge">✦ ${escapeHtml(t('hero_badge'))}</span>
        <h1 class="hero-title">${escapeHtml(t('hero_title'))}</h1>
        <p class="hero-subtitle">${escapeHtml(t('hero_subtitle'))}</p>
        <div class="hero-ctas">
          <button class="btn btn-primary btn-lg" id="heroStartBtn">${escapeHtml(t('hero_cta'))}</button>
          <button class="btn btn-secondary btn-lg" id="heroLibBtn">${escapeHtml(t('hero_cta_sec'))}</button>
        </div>
        <div class="hero-shelf-stage">
          <div class="hero-books-row">
            ${heroBooks
              .map(
                (b, idx) => `
              <div class="hero-book-cover ${idx === 1 ? 'center' : ''}" data-book-id="${b.id}" style="background:${escapeHtml(b.coverGradient)};padding:0;overflow:hidden;">
                ${b.coverUrl ? `<img src="${escapeHtml(b.coverUrl)}" alt="${escapeHtml(b.title)}" style="width:100%;height:100%;object-fit:cover;display:block;" />` : `<div style="padding:14px;"><small>${escapeHtml(b.author)}</small><strong>${escapeHtml(b.title)}</strong></div>`}
              </div>
            `
              )
              .join('')}
          </div>
          <div class="wooden-shelf"></div>
        </div>
      </section>

      <section class="section-block">
        <div class="section-header">
          <h2 class="section-title">${escapeHtml(t('bestsellers'))}</h2>
          <div class="carousel-controls">
            <button class="circle-arrow" data-scroll-target="bestTrack" data-dir="-1">‹</button>
            <button class="circle-arrow" data-scroll-target="bestTrack" data-dir="1">›</button>
          </div>
        </div>
        <div class="carousel-track" id="bestTrack">
          ${bestsellers.map(renderBookCard).join('')}
        </div>
      </section>

      <section class="section-block premium-showcase">
        <div class="section-header">
          <div>
            <h2 class="section-title">👑 ${escapeHtml(t('premium_title'))}</h2>
            <p style="opacity:0.78;font-size:0.92rem;margin-top:4px;">${escapeHtml(t('premium_sub'))}</p>
          </div>
          <div class="carousel-controls">
            <button class="circle-arrow" data-scroll-target="premTrack" data-dir="-1">‹</button>
            <button class="circle-arrow" data-scroll-target="premTrack" data-dir="1">›</button>
          </div>
        </div>
        <div class="carousel-track" id="premTrack">
          ${premiums.map(renderBookCard).join('')}
        </div>
      </section>

      <section class="section-block">
        <div class="section-header">
          <h2 class="section-title">${escapeHtml(t('top_books'))}</h2>
          <div class="pill-tabs">
            <button class="pill-tab ${state.topPeriod === 'daily' ? 'active' : ''}" data-period="daily">${escapeHtml(t('daily'))}</button>
            <button class="pill-tab ${state.topPeriod === 'weekly' ? 'active' : ''}" data-period="weekly">${escapeHtml(t('weekly'))}</button>
            <button class="pill-tab ${state.topPeriod === 'monthly' ? 'active' : ''}" data-period="monthly">${escapeHtml(t('monthly'))}</button>
          </div>
        </div>
        <div class="carousel-track" id="topTrack">
          ${topBooks.map(renderBookCard).join('')}
        </div>
      </section>

      <section class="section-block">
        <div class="section-header">
          <h2 class="section-title">${escapeHtml(t('genres_title'))}</h2>
        </div>
        <div class="genre-strip">
          ${genres
            .map((g) => `<button class="genre-chip" data-genre-jump="${escapeHtml(g)}">${escapeHtml(g)}</button>`)
            .join('')}
        </div>
      </section>

      <section class="section-block">
        <div class="section-header">
          <h2 class="section-title">${escapeHtml(t('authors_title'))}</h2>
          <button class="btn btn-secondary btn-sm" id="viewAllAuthorsBtn">Barchasi →</button>
        </div>
        <div class="grid-cards">
          ${authors
            .slice(0, 4)
            .map(
              ([author, count]) => `
            <div class="panel" style="cursor:pointer" data-author-jump="${escapeHtml(author)}">
              <div style="font-size:1.5rem;margin-bottom:8px;">✍️</div>
              <div style="font-weight:800;font-size:1.05rem;">${escapeHtml(author)}</div>
              <div style="color:var(--text-muted);font-size:0.85rem;margin-top:4px;">${count} ta kitob</div>
            </div>
          `
            )
            .join('')}
        </div>
      </section>
    </div>
  `;

  document.getElementById('heroStartBtn').onclick = () => {
    if (state.user) navigate('shelf');
    else openAuthModal('register');
  };
  document.getElementById('heroLibBtn').onclick = () => navigate('library');
  document.getElementById('viewAllAuthorsBtn').onclick = () => navigate('authors');

  main.querySelectorAll('[data-scroll-target]').forEach((btn) => {
    btn.onclick = () => {
      const track = document.getElementById(btn.dataset.scrollTarget);
      track.scrollBy({ left: Number(btn.dataset.dir) * 460, behavior: 'smooth' });
    };
  });

  main.querySelectorAll('[data-period]').forEach((btn) => {
    btn.onclick = () => {
      state.topPeriod = btn.dataset.period;
      renderHome(main);
    };
  });

  main.querySelectorAll('[data-genre-jump]').forEach((btn) => {
    btn.onclick = () => {
      state.libraryFilter.genre = btn.dataset.genreJump;
      navigate('library');
    };
  });

  main.querySelectorAll('[data-author-jump]').forEach((card) => {
    card.onclick = () => {
      state.libraryFilter.q = card.dataset.authorJump;
      navigate('library');
    };
  });

  attachBookCardClicks(main);
}

// ---------- LIBRARY VIEW ----------
function renderLibrary(main) {
  const genres = [...new Set(state.books.map((b) => b.genre))];
  const languages = [...new Set(state.books.map((b) => b.language))];

  const filtered = state.books.filter((b) => {
    const q = state.libraryFilter.q.trim().toLowerCase();
    const matchQ =
      !q ||
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.genre.toLowerCase().includes(q);
    const matchG = state.libraryFilter.genre === 'all' || b.genre === state.libraryFilter.genre;
    const matchL = state.libraryFilter.language === 'all' || b.language === state.libraryFilter.language;
    return matchQ && matchG && matchL;
  });

  main.innerHTML = `
    <div class="container">
      <div class="section-header">
        <h1 class="section-title">${escapeHtml(t('nav_library'))} (${filtered.length})</h1>
      </div>
      <div class="filter-bar">
        <input class="input" id="libSearchInput" placeholder="Kitob nomi yoki muallifni izlang..." value="${escapeHtml(state.libraryFilter.q)}" />
        <select class="select" id="libGenreSelect">
          <option value="all">Barcha ruknlar</option>
          ${genres.map((g) => `<option value="${escapeHtml(g)}" ${state.libraryFilter.genre === g ? 'selected' : ''}>${escapeHtml(g)}</option>`).join('')}
        </select>
        <select class="select" id="libLangSelect">
          <option value="all">Barcha tillar</option>
          ${languages.map((l) => `<option value="${escapeHtml(l)}" ${state.libraryFilter.language === l ? 'selected' : ''}>${escapeHtml(l)}</option>`).join('')}
        </select>
      </div>
      <div class="grid-cards" id="libraryGrid">
        ${filtered.length ? filtered.map(renderBookCard).join('') : '<p style="color:var(--text-muted)">Hech narsa topilmadi.</p>'}
      </div>
    </div>
  `;

  document.getElementById('libSearchInput').oninput = (e) => {
    state.libraryFilter.q = e.target.value;
    renderLibrary(main);
    const inp = document.getElementById('libSearchInput');
    inp.focus();
    inp.setSelectionRange(inp.value.length, inp.value.length);
  };
  document.getElementById('libGenreSelect').onchange = (e) => {
    state.libraryFilter.genre = e.target.value;
    renderLibrary(main);
  };
  document.getElementById('libLangSelect').onchange = (e) => {
    state.libraryFilter.language = e.target.value;
    renderLibrary(main);
  };
  attachBookCardClicks(main);
}

// ---------- MUTOLAAXONA (SHELF) ----------
async function renderShelf(main) {
  if (!state.user) {
    main.innerHTML = `
      <div class="container">
        <div class="panel" style="text-align:center;padding:48px 24px;">
          <h2>Mutolaaxona — Shaxsiy javon</h2>
          <p style="color:var(--text-muted);margin:10px 0 22px;">O‘qiyotgan va rejalashtirgan kitoblaringizni SQL bazasida saqlash uchun tizimga kiring.</p>
          <button class="btn btn-primary btn-md" id="shelfLoginBtn">Kirish / Ro‘yxatdan o‘tish</button>
        </div>
      </div>
    `;
    document.getElementById('shelfLoginBtn').onclick = () => openAuthModal('login');
    return;
  }

  const { items } = await api('/api/shelf');
  const counts = {
    reading: items.filter((i) => i.shelfStatus === 'reading').length,
    planned: items.filter((i) => i.shelfStatus === 'planned').length,
    finished: items.filter((i) => i.shelfStatus === 'finished').length
  };
  const visible = items.filter((i) => i.shelfStatus === state.shelfTab);

  main.innerHTML = `
    <div class="container">
      <div class="section-header">
        <h1 class="section-title">Mutolaaxona</h1>
        <div class="pill-tabs">
          <button class="pill-tab ${state.shelfTab === 'reading' ? 'active' : ''}" data-stab="reading">O‘qiyapman (${counts.reading})</button>
          <button class="pill-tab ${state.shelfTab === 'planned' ? 'active' : ''}" data-stab="planned">Rejada (${counts.planned})</button>
          <button class="pill-tab ${state.shelfTab === 'finished' ? 'active' : ''}" data-stab="finished">Tugatdim (${counts.finished})</button>
        </div>
      </div>
      <div class="grid-cards">
        ${visible.length ? visible.map(renderBookCard).join('') : '<div class="panel" style="grid-column:1/-1;color:var(--text-muted)">Bu bo‘limda hozircha kitob yo‘q. Kutubxonadan kitob tanlab javonga qo‘shing.</div>'}
      </div>
    </div>
  `;

  main.querySelectorAll('[data-stab]').forEach((btn) => {
    btn.onclick = () => {
      state.shelfTab = btn.dataset.stab;
      renderShelf(main);
    };
  });
  attachBookCardClicks(main);
}

// ---------- OROM (AUDIO & AMBIENT) ----------
function setAmbientSound(mode) {
  state.ambientMode = mode;
  if (ambientNode) {
    try {
      ambientNode.stop();
    } catch {}
    ambientNode = null;
  }
  if (mode === 'off') return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  if (!ambientCtx) ambientCtx = new AudioCtx();
  const bufferSize = ambientCtx.sampleRate * 2;
  const buffer = ambientCtx.createBuffer(1, bufferSize, ambientCtx.sampleRate);
  const data = buffer.getChannelData(0);
  let lastOut = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    data[i] = (lastOut + 0.04 * white) / 1.04;
    lastOut = data[i];
    data[i] *= mode === 'rain' ? 0.14 : mode === 'breeze' ? 0.09 : 0.06;
  }
  const source = ambientCtx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.connect(ambientCtx.destination);
  source.start();
  ambientNode = source;
}

async function renderOrom(main) {
  const { reflections } = await api(`/api/orom?mood=${encodeURIComponent(state.oromMood)}`);
  const moods = ['all', 'Ilhom', 'Falsafa', 'Tarix', 'Diqqat'];

  main.innerHTML = `
    <div class="container">
      <div class="section-header">
        <div>
          <h1 class="section-title">Orom — Tovushbezak va Mulohazalar</h1>
          <p style="color:var(--text-muted);font-size:0.92rem;">Tinchlantiruvchi muhit tovushlari va kitobxonlar ovozli xulosalari</p>
        </div>
        <div class="pill-tabs">
          <button class="pill-tab ${state.ambientMode === 'off' ? 'active' : ''}" data-amb="off">🔇 O‘chiq</button>
          <button class="pill-tab ${state.ambientMode === 'rain' ? 'active' : ''}" data-amb="rain">🌧 Yomg‘ir</button>
          <button class="pill-tab ${state.ambientMode === 'breeze' ? 'active' : ''}" data-amb="breeze">🍃 Shabboda</button>
          <button class="pill-tab ${state.ambientMode === 'warmth' ? 'active' : ''}" data-amb="warmth">🔥 Kamin</button>
        </div>
      </div>

      <div class="genre-strip" style="margin-bottom:22px;">
        ${moods.map((m) => `<button class="genre-chip ${state.oromMood === m ? 'active' : ''}" data-mood="${m}">${m === 'all' ? 'Barcha kayfiyatlar' : m}</button>`).join('')}
      </div>

      ${
        state.user
          ? `
        <form class="panel" id="oromForm" style="margin-bottom:24px;display:grid;gap:12px;">
          <h3 style="font-size:1rem;">Yangi Orom mulohazasini qo‘shish</h3>
          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            <input class="input" id="oromTitle" placeholder="Sarlavha..." style="flex:2 1 220px;" required />
            <select class="select" id="oromMoodSel" style="flex:1 1 140px;">
              <option value="Ilhom">Ilhom</option>
              <option value="Falsafa">Falsafa</option>
              <option value="Tarix">Tarix</option>
              <option value="Diqqat">Diqqat</option>
            </select>
          </div>
          <textarea class="textarea" id="oromTranscript" rows="2" placeholder="Kitobdan olgan taassurotingiz..." required></textarea>
          <button class="btn btn-primary btn-sm" style="width:fit-content;" type="submit">SQL bazaga saqlash</button>
        </form>
      `
          : ''
      }

      <div class="grid-cards">
        ${reflections
          .map(
            (r) => `
          <div class="panel" style="display:flex;flex-direction:column;gap:10px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="badge badge-orange">${escapeHtml(r.mood)}</span>
              <span style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(r.duration_label)}</span>
            </div>
            <h3 style="font-size:1.05rem;">${escapeHtml(r.title)}</h3>
            <p style="font-size:0.88rem;color:var(--text-muted);">${escapeHtml(r.transcript)}</p>
            <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;padding-top:8px;">
              <small style="color:var(--text-muted);">${escapeHtml(r.speaker_name)}</small>
              <button class="btn btn-secondary btn-sm" data-speak="${escapeHtml(r.transcript)}">▶ Tinglash</button>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    </div>
  `;

  main.querySelectorAll('[data-amb]').forEach((btn) => {
    btn.onclick = () => {
      setAmbientSound(btn.dataset.amb);
      renderOrom(main);
    };
  });
  main.querySelectorAll('[data-mood]').forEach((btn) => {
    btn.onclick = () => {
      state.oromMood = btn.dataset.mood;
      renderOrom(main);
    };
  });
  main.querySelectorAll('[data-speak]').forEach((btn) => {
    btn.onclick = () => {
      if (!window.speechSynthesis) return showToast('Brauzeringiz ovozli o‘qishni qo‘llamaydi', 'error');
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(btn.dataset.speak);
      window.speechSynthesis.speak(u);
      showToast('Ovozli ijro boshlandi');
    };
  });

  const form = document.getElementById('oromForm');
  if (form) {
    form.onsubmit = async (e) => {
      e.preventDefault();
      try {
        await api('/api/orom', {
          method: 'POST',
          body: JSON.stringify({
            title: document.getElementById('oromTitle').value,
            mood: document.getElementById('oromMoodSel').value,
            transcript: document.getElementById('oromTranscript').value
          })
        });
        showToast('Orom mulohazasi saqlandi!', 'success');
        renderOrom(main);
      } catch (err) {
        showToast(err.message, 'error');
      }
    };
  }
}

// ---------- MARRA & LEADERBOARD ----------
async function renderMarra(main) {
  const { userStats, leaderboard } = await api('/api/marra');
  const todayMin = userStats?.todayMinutes || 0;
  const goalMin = userStats?.dailyGoalMinutes || 30;
  const pct = Math.min(100, Math.round((todayMin / goalMin) * 100));

  main.innerHTML = `
    <div class="container">
      <div class="section-header">
        <h1 class="section-title">Marra — Kunlik Maqsad va Arena Reytingi</h1>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Bugungi mutolaa</div>
          <div class="kpi-value">${todayMin} / ${goalMin} daq</div>
          <div style="height:8px;background:var(--border);border-radius:999px;margin-top:10px;overflow:hidden;">
            <div style="width:${pct}%;height:100%;background:var(--brand);"></div>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Uzilishsiz seriya</div>
          <div class="kpi-value">🔥 ${userStats?.streakDays || 0} kun</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Tezkor qo‘shish</div>
          <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
            <button class="btn btn-secondary btn-sm" data-log-min="5">+5 daq</button>
            <button class="btn btn-secondary btn-sm" data-log-min="15">+15 daq</button>
            <button class="btn btn-primary btn-sm" data-log-min="30">+30 daq</button>
          </div>
        </div>
      </div>

      <h2 style="font-size:1.25rem;margin-bottom:14px;">🏆 KitobPro Anti-Cheat Arena Reytingi</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Kitobxon</th>
              <th>Kitob</th>
              <th>Natija</th>
              <th>Aniqlik</th>
              <th>Vaqt</th>
              <th>Holat</th>
            </tr>
          </thead>
          <tbody>
            ${leaderboard
              .map(
                (row, i) => `
              <tr>
                <td><strong>${i + 1}</strong></td>
                <td>${escapeHtml(row.reader_name)}</td>
                <td>${escapeHtml(row.book_title)}</td>
                <td>${row.score} / ${row.total_questions}</td>
                <td><strong>${row.accuracy}%</strong></td>
                <td>${row.duration_seconds}s</td>
                <td>${row.verified ? '<span class="badge badge-green">✓ Tasdiqlangan</span>' : '<span class="badge badge-red">⚠ Ogohlantirish</span>'}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  main.querySelectorAll('[data-log-min]').forEach((btn) => {
    btn.onclick = async () => {
      if (!state.user) return openAuthModal('login');
      try {
        await api('/api/marra/log', {
          method: 'POST',
          body: JSON.stringify({ minutes: Number(btn.dataset.logMin) })
        });
        showToast(`+${btn.dataset.logMin} daqiqa SQL bazasiga yozildi!`, 'success');
        renderMarra(main);
      } catch (err) {
        showToast(err.message, 'error');
      }
    };
  });
}

// ---------- DAVRA (COMMUNITY) ----------
async function renderDavra(main) {
  const { posts } = await api('/api/davra');
  main.innerHTML = `
    <div class="container">
      <div class="section-header">
        <h1 class="section-title">Davra — Kitobxonlar Fikr Almashinuvi</h1>
      </div>

      ${
        state.user
          ? `
        <form class="panel" id="davraForm" style="margin-bottom:24px;display:grid;gap:12px;">
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <select class="select" id="davraBookSel" style="flex:1 1 220px;">
              <option value="">Umumiy fikr / iqtibos</option>
              ${state.books.map((b) => `<option value="${b.id}">${escapeHtml(b.title)}</option>`).join('')}
            </select>
          </div>
          <textarea class="textarea" id="davraContent" rows="2" placeholder="Sevimli iqtibosingiz yoki fikringizni yozing..." required></textarea>
          <button class="btn btn-primary btn-sm" style="width:fit-content;" type="submit">Davraga joylash</button>
        </form>
      `
          : `
        <div class="panel" style="margin-bottom:24px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <span>Fikr qoldirish va layk bosish uchun tizimga kiring.</span>
          <button class="btn btn-primary btn-sm" id="davraLoginBtn">Kirish</button>
        </div>
      `
      }

      <div style="display:grid;gap:14px;">
        ${posts
          .map(
            (p) => `
          <div class="panel">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <div>
                <strong>${escapeHtml(p.authorName)}</strong>
                ${p.bookTitle ? `<span class="badge badge-orange" style="margin-left:8px;">${escapeHtml(p.bookTitle)}</span>` : ''}
              </div>
              <small style="color:var(--text-muted);">${new Date(p.createdAt).toLocaleDateString()}</small>
            </div>
            <p style="font-size:0.96rem;margin-bottom:12px;">${escapeHtml(p.content)}</p>
            <button class="btn btn-secondary btn-sm" data-like-post="${p.id}">
              ${p.likedByMe ? '❤️' : '🤍'} ${p.likesCount}
            </button>
          </div>
        `
          )
          .join('')}
      </div>
    </div>
  `;

  const loginBtn = document.getElementById('davraLoginBtn');
  if (loginBtn) loginBtn.onclick = () => openAuthModal('login');

  const form = document.getElementById('davraForm');
  if (form) {
    form.onsubmit = async (e) => {
      e.preventDefault();
      try {
        const bookVal = document.getElementById('davraBookSel').value;
        await api('/api/davra', {
          method: 'POST',
          body: JSON.stringify({
            bookId: bookVal ? Number(bookVal) : null,
            content: document.getElementById('davraContent').value
          })
        });
        showToast('Fikringiz Davraga qo‘shildi!', 'success');
        renderDavra(main);
      } catch (err) {
        showToast(err.message, 'error');
      }
    };
  }

  main.querySelectorAll('[data-like-post]').forEach((btn) => {
    btn.onclick = async () => {
      if (!state.user) return openAuthModal('login');
      await api(`/api/davra/${btn.dataset.likePost}/like`, { method: 'POST' });
      renderDavra(main);
    };
  });
}

// ---------- AUTHORS VIEW ----------
function renderAuthors(main) {
  const map = new Map();
  for (const b of state.books) {
    if (!map.has(b.author)) map.set(b.author, []);
    map.get(b.author).push(b);
  }

  main.innerHTML = `
    <div class="container">
      <div class="section-header">
        <h1 class="section-title">${escapeHtml(t('authors_title'))}</h1>
      </div>
      <div class="grid-cards">
        ${[...map.entries()]
          .map(
            ([author, list]) => `
          <div class="panel" style="cursor:pointer" data-author-filter="${escapeHtml(author)}">
            <div style="font-size:1.8rem;margin-bottom:10px;">🖋️</div>
            <h3 style="font-size:1.08rem;">${escapeHtml(author)}</h3>
            <p style="color:var(--text-muted);font-size:0.86rem;margin-top:4px;">${list.length} ta asar • ${escapeHtml(list[0].genre)}</p>
          </div>
        `
          )
          .join('')}
      </div>
    </div>
  `;

  main.querySelectorAll('[data-author-filter]').forEach((card) => {
    card.onclick = () => {
      state.libraryFilter.q = card.dataset.authorFilter;
      navigate('library');
    };
  });
}

// ---------- ADMIN DASHBOARD (PROTECTED SQL VIEW) ----------
async function renderAdmin(main) {
  if (state.user?.role !== 'admin') {
    navigate('home');
    return;
  }

  const [{ overview }, { users }] = await Promise.all([
    api('/api/admin/overview'),
    api(`/api/admin/users?q=${encodeURIComponent(state.adminSearch)}`)
  ]);

  main.innerHTML = `
    <div class="container">
      <div class="section-header">
        <div>
          <span class="badge badge-purple" style="margin-bottom:6px;">ADMINISTRATION • SQL LIVE</span>
          <h1 class="section-title">Admin Boshqaruv Paneli</h1>
        </div>
        <div class="pill-tabs">
          <button class="pill-tab ${state.adminTab === 'users' ? 'active' : ''}" data-atab="users">Foydalanuvchilar (${overview.totalUsers})</button>
          <button class="pill-tab ${state.adminTab === 'books' ? 'active' : ''}" data-atab="books">Kitoblar (${overview.totalBooks})</button>
          <button class="pill-tab ${state.adminTab === 'exams' ? 'active' : ''}" data-atab="exams">Imtihonlar (${overview.totalExams})</button>
          <button class="pill-tab ${state.adminTab === 'tickets' ? 'active' : ''}" data-atab="tickets">Murojaatlar (${overview.openTickets})</button>
          <button class="pill-tab ${state.adminTab === 'audit' ? 'active' : ''}" data-atab="audit">Xavfsizlik Jurnali</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-label">Jami Foydalanuvchilar</div><div class="kpi-value">${overview.totalUsers}</div></div>
        <div class="kpi-card"><div class="kpi-label">Faol Akkauntlar</div><div class="kpi-value">${overview.activeUsers}</div></div>
        <div class="kpi-card"><div class="kpi-label">Kutubxona Kitoblari</div><div class="kpi-value">${overview.totalBooks}</div></div>
        <div class="kpi-card"><div class="kpi-label">Arena Imtihonlari</div><div class="kpi-value">${overview.totalExams}</div></div>
        <div class="kpi-card"><div class="kpi-label">Jami Mutolaa (daq)</div><div class="kpi-value">${overview.totalReadingMinutes}</div></div>
        <div class="kpi-card"><div class="kpi-label">Ochiq Murojaatlar</div><div class="kpi-value">${overview.openTickets}</div></div>
      </div>

      <div id="adminTabContent"></div>
    </div>
  `;

  main.querySelectorAll('[data-atab]').forEach((btn) => {
    btn.onclick = () => {
      state.adminTab = btn.dataset.atab;
      renderAdmin(main);
    };
  });

  const content = document.getElementById('adminTabContent');

  if (state.adminTab === 'users') {
    content.innerHTML = `
      <div class="filter-bar">
        <input class="input" id="adminUserSearch" placeholder="Ism yoki email bo‘yicha qidirish..." value="${escapeHtml(state.adminSearch)}" />
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Foydalanuvchi</th>
              <th>Rol</th>
              <th>Holat</th>
              <th>Mutolaa</th>
              <th>Kitoblar</th>
              <th>Imtihonlar</th>
              <th>Ro‘yxatdan o‘tgan</th>
              <th>Amallar</th>
            </tr>
          </thead>
          <tbody>
            ${users
              .map(
                (u) => `
              <tr>
                <td>#${u.id}</td>
                <td>
                  <strong>${escapeHtml(u.full_name)}</strong><br/>
                  <small style="color:var(--text-muted)">${escapeHtml(u.email)}</small>
                </td>
                <td><span class="badge ${u.role === 'admin' ? 'badge-purple' : 'badge-orange'}">${escapeHtml(u.role)}</span></td>
                <td><span class="badge ${u.is_active ? 'badge-green' : 'badge-red'}">${u.is_active ? 'Faol' : 'Bloklangan'}</span></td>
                <td>${u.total_minutes} daq</td>
                <td>${u.books_count}</td>
                <td>${u.exams_count} (${u.avg_accuracy}%)</td>
                <td><small>${new Date(u.created_at).toLocaleDateString()}</small></td>
                <td>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button class="btn btn-secondary btn-sm" data-inspect-user="${u.id}">Ko‘rish</button>
                    <button class="btn btn-secondary btn-sm" data-toggle-role="${u.id}" data-role="${u.role === 'admin' ? 'user' : 'admin'}">${u.role === 'admin' ? 'User qilish' : 'Admin qilish'}</button>
                    <button class="btn ${u.is_active ? 'btn-danger' : 'btn-primary'} btn-sm" data-toggle-active="${u.id}" data-active="${!u.is_active}">${u.is_active ? 'Bloklash' : 'Faollashtirish'}</button>
                  </div>
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;

    document.getElementById('adminUserSearch').oninput = (e) => {
      state.adminSearch = e.target.value;
      renderAdmin(main);
      const inp = document.getElementById('adminUserSearch');
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
    };

    content.querySelectorAll('[data-inspect-user]').forEach((btn) => {
      btn.onclick = () => openAdminUserModal(Number(btn.dataset.inspectUser));
    });

    content.querySelectorAll('[data-toggle-role]').forEach((btn) => {
      btn.onclick = async () => {
        try {
          await api(`/api/admin/users/${btn.dataset.toggleRole}`, {
            method: 'PATCH',
            body: JSON.stringify({ role: btn.dataset.role })
          });
          showToast('Foydalanuvchi roli yangilandi', 'success');
          renderAdmin(main);
        } catch (err) {
          showToast(err.message, 'error');
        }
      };
    });

    content.querySelectorAll('[data-toggle-active]').forEach((btn) => {
      btn.onclick = async () => {
        try {
          await api(`/api/admin/users/${btn.dataset.toggleActive}`, {
            method: 'PATCH',
            body: JSON.stringify({ isActive: btn.dataset.active === 'true' })
          });
          showToast('Foydalanuvchi holati yangilandi', 'success');
          renderAdmin(main);
        } catch (err) {
          showToast(err.message, 'error');
        }
      };
    });
  } else if (state.adminTab === 'books') {
    content.innerHTML = `
      <form class="panel" id="adminAddBookForm" style="margin-bottom:22px;display:grid;gap:12px;">
        <h3>Yangi kitob qo‘shish (SQL)</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;">
          <input class="input" id="abTitle" placeholder="Kitob nomi" required />
          <input class="input" id="abAuthor" placeholder="Muallif" required />
          <input class="input" id="abGenre" placeholder="Rukn (masalan: Biznes)" value="Badiiy adabiyot" required />
          <input class="input" id="abLang" placeholder="Til" value="O'zbekcha" required />
        </div>
        <textarea class="textarea" id="abSynopsis" rows="2" placeholder="Qisqacha mazmuni..." required></textarea>
        <label style="display:flex;align-items:center;gap:8px;font-size:0.9rem;">
          <input type="checkbox" id="abPremium" /> Premium kitob
        </label>
        <button class="btn btn-primary btn-sm" style="width:fit-content;" type="submit">SQL bazaga qo‘shish</button>
      </form>
      <div class="table-wrap">
        <table>
          <thead><tr><th>ID</th><th>Nomi</th><th>Muallif</th><th>Rukn</th><th>Turi</th><th>Amal</th></tr></thead>
          <tbody>
            ${state.books
              .map(
                (b) => `
              <tr>
                <td>#${b.id}</td>
                <td><strong>${escapeHtml(b.title)}</strong></td>
                <td>${escapeHtml(b.author)}</td>
                <td>${escapeHtml(b.genre)}</td>
                <td>${b.isPremium ? '<span class="badge badge-orange">Premium</span>' : '<span class="badge badge-green">Bepul</span>'}</td>
                <td><button class="btn btn-danger btn-sm" data-del-book="${b.id}">O‘chirish</button></td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;

    document.getElementById('adminAddBookForm').onsubmit = async (e) => {
      e.preventDefault();
      try {
        await api('/api/admin/books', {
          method: 'POST',
          body: JSON.stringify({
            title: document.getElementById('abTitle').value,
            author: document.getElementById('abAuthor').value,
            genre: document.getElementById('abGenre').value,
            language: document.getElementById('abLang').value,
            synopsis: document.getElementById('abSynopsis').value,
            isPremium: document.getElementById('abPremium').checked
          })
        });
        await loadBooks();
        showToast('Kitob SQL bazaga qo‘shildi!', 'success');
        renderAdmin(main);
      } catch (err) {
        showToast(err.message, 'error');
      }
    };

    content.querySelectorAll('[data-del-book]').forEach((btn) => {
      btn.onclick = async () => {
        await api(`/api/admin/books/${btn.dataset.delBook}`, { method: 'DELETE' });
        await loadBooks();
        showToast('Kitob o‘chirildi');
        renderAdmin(main);
      };
    });
  } else if (state.adminTab === 'exams') {
    const { exams } = await api('/api/admin/exams');
    content.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead><tr><th>Foydalanuvchi</th><th>Kitob</th><th>Ball</th><th>Aniqlik</th><th>Ogohlantirish</th><th>Holat</th><th>Sana</th></tr></thead>
          <tbody>
            ${exams
              .map(
                (ex) => `
              <tr>
                <td><strong>${escapeHtml(ex.full_name)}</strong><br/><small>${escapeHtml(ex.email)}</small></td>
                <td>${escapeHtml(ex.book_title)}</td>
                <td>${ex.score}/${ex.total_questions}</td>
                <td><strong>${ex.accuracy}%</strong></td>
                <td>${ex.cheat_warnings}</td>
                <td>${ex.verified ? '<span class="badge badge-green">Tasdiqlangan</span>' : '<span class="badge badge-red">Shubhali</span>'}</td>
                <td><small>${new Date(ex.created_at).toLocaleString()}</small></td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  } else if (state.adminTab === 'tickets') {
    const { tickets } = await api('/api/admin/tickets');
    content.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead><tr><th>ID</th><th>Kimdan</th><th>Mavzu</th><th>Xabar</th><th>Holat</th><th>Amal</th></tr></thead>
          <tbody>
            ${
              tickets.length
                ? tickets
                    .map(
                      (tk) => `
              <tr>
                <td>#${tk.id}</td>
                <td><strong>${escapeHtml(tk.name)}</strong><br/><small>${escapeHtml(tk.email)}</small></td>
                <td>${escapeHtml(tk.subject)}</td>
                <td>${escapeHtml(tk.message)}</td>
                <td><span class="badge ${tk.status === 'resolved' ? 'badge-green' : 'badge-orange'}">${tk.status}</span></td>
                <td>
                  <button class="btn btn-secondary btn-sm" data-ticket-id="${tk.id}" data-ticket-status="${tk.status === 'open' ? 'resolved' : 'open'}">
                    ${tk.status === 'open' ? 'Hal qilindi' : 'Qayta ochish'}
                  </button>
                </td>
              </tr>
            `
                    )
                    .join('')
                : '<tr><td colspan="6" style="color:var(--text-muted)">Murojaatlar yo‘q</td></tr>'
            }
          </tbody>
        </table>
      </div>
    `;
    content.querySelectorAll('[data-ticket-id]').forEach((btn) => {
      btn.onclick = async () => {
        await api(`/api/admin/tickets/${btn.dataset.ticketId}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: btn.dataset.ticketStatus })
        });
        renderAdmin(main);
      };
    });
  } else if (state.adminTab === 'audit') {
    const { logs } = await api('/api/admin/audit');
    content.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead><tr><th>Vaqt</th><th>Harakat</th><th>Foydalanuvchi</th><th>Tafsilot</th><th>IP</th></tr></thead>
          <tbody>
            ${logs
              .map(
                (l) => `
              <tr>
                <td><small>${new Date(l.created_at).toLocaleString()}</small></td>
                <td><span class="badge badge-purple">${escapeHtml(l.action)}</span></td>
                <td>${escapeHtml(l.user_email || 'Guest')}</td>
                <td>${escapeHtml(l.details || '')}</td>
                <td><small>${escapeHtml(l.ip_address || '')}</small></td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }
}

async function openAdminUserModal(userId) {
  const data = await api(`/api/admin/users/${userId}`);
  const u = data.user;
  openModal(`
    <h2 style="margin-bottom:6px;">${escapeHtml(u.full_name)}</h2>
    <p style="color:var(--text-muted);margin-bottom:16px;">${escapeHtml(u.email)} • Rol: <strong>${escapeHtml(u.role)}</strong> • Seriya: ${u.streak_days} kun</p>
    <h4 style="margin-bottom:8px;">Mutolaaxona (${data.shelf.length})</h4>
    <div style="margin-bottom:16px;font-size:0.88rem;">
      ${data.shelf.length ? data.shelf.map((s) => `<div>• <strong>${escapeHtml(s.title)}</strong> — ${escapeHtml(s.status)} (${s.progress_percent}%)</div>`).join('') : '<span style="color:var(--text-muted)">Kitob yo‘q</span>'}
    </div>
    <h4 style="margin-bottom:8px;">Imtihon natijalari (${data.exams.length})</h4>
    <div style="font-size:0.88rem;">
      ${data.exams.length ? data.exams.map((ex) => `<div>• <strong>${escapeHtml(ex.book_title)}</strong>: ${ex.score}/${ex.total_questions} (${ex.accuracy}%)</div>`).join('') : '<span style="color:var(--text-muted)">Imtihon topshirmagan</span>'}
    </div>
  `);
}

// ---------- BOOK DETAIL, READER, FLASHCARDS & ANTI-CHEAT EXAM ----------
async function openBookModal(bookId) {
  const { book } = await api(`/api/books/${bookId}`);
  openModal(`
    <div style="display:flex;gap:20px;flex-wrap:wrap;margin-bottom:20px;">
      <div class="book-cover" style="width:155px;height:220px;flex-shrink:0;background:${escapeHtml(book.coverGradient)};margin-bottom:0;padding:0;overflow:hidden;">
        ${book.coverUrl ? `<img src="${escapeHtml(book.coverUrl)}" alt="${escapeHtml(book.title)}" style="width:100%;height:100%;object-fit:cover;display:block;" />` : `<span class="cover-pill">${escapeHtml(book.ageRating)}</span>`}
      </div>
      <div style="flex:1 1 260px;">
        <span class="badge badge-orange" style="margin-bottom:8px;">${escapeHtml(book.genre)} • ${escapeHtml(book.language)}</span>
        <h2 style="font-size:1.45rem;margin-bottom:4px;">${escapeHtml(book.title)}</h2>
        <p style="color:var(--text-muted);font-size:0.92rem;margin-bottom:10px;">Muallif: <strong>${escapeHtml(book.author)}</strong> • Ovoz: ${escapeHtml(book.narrator)}</p>
        <div style="display:flex;gap:14px;font-size:0.85rem;color:var(--text-muted);margin-bottom:14px;">
          <span>⭐ ${book.rating}</span>
          <span>🎧 ${escapeHtml(book.duration)}</span>
          <span>👥 ${escapeHtml(book.readersCount)}</span>
        </div>
        <p style="font-size:0.9rem;line-height:1.55;">${escapeHtml(book.synopsis)}</p>
      </div>
    </div>

    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;">
      <button class="btn btn-primary btn-sm" id="bmReadBtn">📖 Kitobni o‘qish</button>
      <button class="btn btn-secondary btn-sm" id="bmAudioBtn">🎧 Tinglash (${book.chapters?.length || 0} bob)</button>
      <button class="btn btn-secondary btn-sm" id="bmCardsBtn">🃏 Idrok (${book.flashcards.length})</button>
      <button class="btn btn-secondary btn-sm" id="bmExamBtn">🛡️ Test topshirish (${book.questionsCount})</button>
    </div>

    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding-top:12px;border-top:1px solid var(--border);">
      <small style="color:var(--text-muted);font-weight:700;">Mutolaaxona:</small>
      <button class="pill-tab ${book.shelfStatus === 'reading' ? 'active' : ''}" data-shelf-set="reading">O‘qiyapman</button>
      <button class="pill-tab ${book.shelfStatus === 'planned' ? 'active' : ''}" data-shelf-set="planned">Rejada</button>
      <button class="pill-tab ${book.shelfStatus === 'finished' ? 'active' : ''}" data-shelf-set="finished">Tugatdim</button>
    </div>

    <div id="bookInteractiveArea" style="margin-top:18px;"></div>
  `);

  document.querySelectorAll('[data-shelf-set]').forEach((btn) => {
    btn.onclick = async () => {
      if (!state.user) return openAuthModal('login');
      await api('/api/shelf', {
        method: 'POST',
        body: JSON.stringify({ bookId: book.id, status: btn.dataset.shelfSet })
      });
      showToast('Mutolaaxona yangilandi!', 'success');
      openBookModal(book.id);
    };
  });

  const area = document.getElementById('bookInteractiveArea');

  document.getElementById('bmReadBtn').onclick = () => {
    openBookReader(book);
  };

  document.getElementById('bmAudioBtn').onclick = () => {
    const chs = book.chapters || [];
    area.innerHTML = `
      <div class="panel" style="background:var(--surface);display:grid;gap:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div>
            <strong>🎧 Tovushbezak Audio</strong>
            <div style="font-size:0.84rem;color:var(--text-muted);">Ovozlashtiruvchi: ${escapeHtml(book.narrator)}</div>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-primary btn-sm" id="playSampleAudio">▶ Matnni ovozda tinglash</button>
            <button class="btn btn-secondary btn-sm" id="stopSampleAudio">⏹ To‘xtatish</button>
          </div>
        </div>
        ${chs.length ? chs.map((c) => `
          <div style="padding:10px;border:1px solid var(--border);border-radius:10px;background:var(--card);">
            <div style="font-weight:700;font-size:0.88rem;margin-bottom:6px;">${c.chapter_number}-bob: ${escapeHtml(c.title)}</div>
            <audio controls src="${escapeHtml(c.audio_url)}" style="width:100%;height:36px;"></audio>
          </div>
        `).join('') : '<small style="color:var(--text-muted)">Hozircha MP3 boblar yuklanmagan — yuqoridagi ovozli ijro tugmasi orqali tinglashingiz mumkin.</small>'}
      </div>
    `;
    document.getElementById('playSampleAudio').onclick = () => {
      if (!window.speechSynthesis) return showToast('Audio ijro qo‘llanmaydi', 'error');
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(book.sampleText));
    };
    document.getElementById('stopSampleAudio').onclick = () => window.speechSynthesis?.cancel();
  };

  document.getElementById('bmCardsBtn').onclick = () => {
    let idx = 0;
    let flipped = false;
    const renderCard = () => {
      const card = book.flashcards[idx];
      if (!card) {
        area.innerHTML = '<p style="color:var(--text-muted)">Fleshkartalar mavjud emas.</p>';
        return;
      }
      area.innerHTML = `
        <div class="panel" style="background:var(--surface);text-align:center;cursor:pointer;" id="flashcardBox">
          <small style="color:var(--brand);font-weight:700;">IDROK FLESHKARTA ${idx + 1} / ${book.flashcards.length} (Aylantirish uchun bosing)</small>
          <h3 style="margin:16px 0;font-size:1.15rem;">${escapeHtml(flipped ? card.back : card.front)}</h3>
          <div style="display:flex;justify-content:center;gap:8px;">
            <button class="btn btn-secondary btn-sm" id="prevCardBtn">‹ Oldingi</button>
            <button class="btn btn-secondary btn-sm" id="nextCardBtn">Keyingi ›</button>
          </div>
        </div>
      `;
      document.getElementById('flashcardBox').onclick = (e) => {
        if (e.target.id === 'prevCardBtn' || e.target.id === 'nextCardBtn') return;
        flipped = !flipped;
        renderCard();
      };
      document.getElementById('prevCardBtn').onclick = () => {
        idx = (idx - 1 + book.flashcards.length) % book.flashcards.length;
        flipped = false;
        renderCard();
      };
      document.getElementById('nextCardBtn').onclick = () => {
        idx = (idx + 1) % book.flashcards.length;
        flipped = false;
        renderCard();
      };
    };
    renderCard();
  };

  document.getElementById('bmExamBtn').onclick = () => {
    if (!state.user) return openAuthModal('login');
    startProctoredExam(book, area);
  };
}

function paginateBookText(text, charsPerPage) {
  const clean = String(text || '').trim();
  if (!clean) return ['Matn topilmadi.'];
  const words = clean.split(/(\s+)/);
  const pages = [];
  let current = '';
  for (const token of words) {
    if ((current + token).length > charsPerPage && current.trim().length > 0) {
      pages.push(current.trim());
      current = token.trimStart();
    } else {
      current += token;
    }
  }
  if (current.trim()) pages.push(current.trim());
  return pages.length ? pages : [clean];
}

function openBookReader(book) {
  let fontSize = window.innerWidth < 640 ? 16 : 18;
  let paperTheme = 'light';
  let pageIndex = 0;

  const getCharsPerPage = () => {
    const base = window.innerWidth < 640 ? 680 : 1150;
    return Math.round(base * (18 / fontSize));
  };

  let pages = paginateBookText(book.sampleText, getCharsPerPage());
  if (book.progressPercent > 0 && pages.length > 1) {
    pageIndex = Math.min(pages.length - 1, Math.floor((book.progressPercent / 100) * pages.length));
  }

  const overlay = document.createElement('div');
  overlay.className = 'reader-overlay';
  document.body.appendChild(overlay);

  const saveProgress = () => {
    if (!state.user) return;
    const pct = Math.round(((pageIndex + 1) / pages.length) * 100);
    const status = pct >= 98 ? 'finished' : 'reading';
    api('/api/shelf', {
      method: 'POST',
      body: JSON.stringify({ bookId: book.id, status, progressPercent: pct })
    }).catch(() => {});
  };

  const render = (flipDir = '') => {
    overlay.className = `reader-overlay ${paperTheme === 'sepia' ? 'theme-sepia' : paperTheme === 'night' ? 'theme-night' : ''}`;
    const pct = Math.round(((pageIndex + 1) / pages.length) * 100);

    overlay.innerHTML = `
      <div class="reader-topbar">
        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
          <strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:220px;">📖 ${escapeHtml(book.title)}</strong>
          <small style="opacity:0.7;">${escapeHtml(book.author)}</small>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <button class="btn btn-secondary btn-sm" data-rtheme="light">Oq</button>
          <button class="btn btn-secondary btn-sm" data-rtheme="sepia">Sepia</button>
          <button class="btn btn-secondary btn-sm" data-rtheme="night">Tungi</button>
          <button class="btn btn-secondary btn-sm" id="rFontDec">A-</button>
          <button class="btn btn-secondary btn-sm" id="rFontInc">A+</button>
          ${book.ebookUrl ? `<a class="btn btn-primary btn-sm" href="${escapeHtml(book.ebookUrl)}" target="_blank" rel="noopener">📄 Fayl</a>` : ''}
          <button class="btn btn-danger btn-sm" id="rCloseBtn">✕ Yopish</button>
        </div>
      </div>

      <div class="reader-stage" id="readerStage">
        <article class="book-page-sheet ${flipDir}" id="bookPageSheet">
          <div class="page-header-meta">
            <span>${escapeHtml(book.title)}</span>
            <span>${pct}% o‘qildi</span>
          </div>
          <div class="page-body-text" style="font-size:${fontSize}px;">${escapeHtml(pages[pageIndex])}</div>
          <div class="page-footer-num">
            <span>← Chapga/o‘ngga suring (swipe)</span>
            <strong>Sahifa ${pageIndex + 1} / ${pages.length}</strong>
          </div>
        </article>
      </div>

      <div class="reader-bottombar">
        <button class="btn btn-secondary btn-sm" id="rPrevBtn" ${pageIndex === 0 ? 'disabled' : ''}>‹ Oldingi</button>
        <input class="reader-scrubber" id="rScrubber" type="range" min="0" max="${Math.max(0, pages.length - 1)}" value="${pageIndex}" />
        <button class="btn btn-primary btn-sm" id="rNextBtn" ${pageIndex >= pages.length - 1 ? 'disabled' : ''}>Keyingi ›</button>
      </div>
    `;

    const goNext = () => {
      if (pageIndex < pages.length - 1) {
        pageIndex += 1;
        render('flip-next');
        saveProgress();
      }
    };
    const goPrev = () => {
      if (pageIndex > 0) {
        pageIndex -= 1;
        render('flip-prev');
        saveProgress();
      }
    };

    overlay.querySelectorAll('[data-rtheme]').forEach((b) => {
      b.onclick = () => { paperTheme = b.dataset.rtheme; render(); };
    });
    document.getElementById('rFontDec').onclick = () => {
      fontSize = Math.max(13, fontSize - 2);
      pages = paginateBookText(book.sampleText, getCharsPerPage());
      pageIndex = Math.min(pageIndex, pages.length - 1);
      render();
    };
    document.getElementById('rFontInc').onclick = () => {
      fontSize = Math.min(24, fontSize + 2);
      pages = paginateBookText(book.sampleText, getCharsPerPage());
      pageIndex = Math.min(pageIndex, pages.length - 1);
      render();
    };
    document.getElementById('rPrevBtn').onclick = goPrev;
    document.getElementById('rNextBtn').onclick = goNext;
    document.getElementById('rScrubber').oninput = (e) => {
      const next = Number(e.target.value);
      const dir = next > pageIndex ? 'flip-next' : 'flip-prev';
      pageIndex = next;
      render(dir);
      saveProgress();
    };
    document.getElementById('rCloseBtn').onclick = cleanup;

    const stage = document.getElementById('readerStage');
    let startX = 0;
    stage.ontouchstart = (e) => { startX = e.changedTouches[0].clientX; };
    stage.ontouchend = (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (dx < -45) goNext();
      else if (dx > 45) goPrev();
    };
    stage.onpointerdown = (e) => { if (e.pointerType === 'mouse') startX = e.clientX; };
    stage.onpointerup = (e) => {
      if (e.pointerType === 'mouse') {
        const dx = e.clientX - startX;
        if (dx < -60) goNext();
        else if (dx > 60) goPrev();
      }
    };
  };

  const onKey = (e) => {
    if (e.key === 'ArrowRight' && pageIndex < pages.length - 1) { pageIndex += 1; render('flip-next'); saveProgress(); }
    else if (e.key === 'ArrowLeft' && pageIndex > 0) { pageIndex -= 1; render('flip-prev'); saveProgress(); }
    else if (e.key === 'Escape') cleanup();
  };
  const cleanup = () => {
    window.removeEventListener('keydown', onKey);
    overlay.remove();
  };
  window.addEventListener('keydown', onKey);
  render();
}

function startProctoredExam(book, area) {
  let warnings = 0;
  const startedAt = Date.now();
  const answers = new Array(book.questions.length).fill(null);

  const onVis = () => {
    if (document.hidden) {
      warnings += 1;
      const warnEl = document.getElementById('examWarnBadge');
      if (warnEl) warnEl.textContent = `⚠ Ogohlantirishlar: ${warnings}`;
    }
  };
  document.addEventListener('visibilitychange', onVis);

  area.innerHTML = `
    <div class="panel" style="background:var(--surface);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <strong>🛡️ Anti-Cheat Arena Imtihon</strong>
        <span class="badge badge-orange" id="examWarnBadge">⚠ Ogohlantirishlar: 0</span>
      </div>
      <div style="display:grid;gap:14px;">
        ${book.questions
          .map(
            (q, qi) => `
          <div>
            <div style="font-weight:700;margin-bottom:6px;">${qi + 1}. ${escapeHtml(q.q)}</div>
            <div style="display:grid;gap:6px;">
              ${q.options
                .map(
                  (opt, oi) => `
                <label style="display:flex;align-items:center;gap:8px;font-size:0.9rem;cursor:pointer;">
                  <input type="radio" name="q_${qi}" value="${oi}" /> ${escapeHtml(opt)}
                </label>
              `
                )
                .join('')}
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      <button class="btn btn-primary btn-md" id="submitExamBtn" style="margin-top:16px;">Imtihonni yakunlash</button>
    </div>
  `;

  area.querySelectorAll('input[type="radio"]').forEach((inp) => {
    inp.onchange = () => {
      const qi = Number(inp.name.split('_')[1]);
      answers[qi] = Number(inp.value);
    };
  });

  document.getElementById('submitExamBtn').onclick = async () => {
    document.removeEventListener('visibilitychange', onVis);
    const durationSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    try {
      const result = await api('/api/exams/submit', {
        method: 'POST',
        body: JSON.stringify({ bookId: book.id, answers, durationSeconds, cheatWarnings: warnings })
      });
      area.innerHTML = `
        <div class="panel" style="text-align:center;">
          <h3>Natija: ${result.score} / ${result.totalQuestions} (${result.accuracy}%)</h3>
          <p style="color:var(--text-muted);margin:8px 0;">Vaqt: ${result.durationSeconds}s • Holat: ${result.verified ? '✓ Tasdiqlangan' : '⚠ Ogohlantirish bilan'}</p>
        </div>
      `;
      showToast('Imtihon natijasi SQL bazaga saqlandi!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };
}

// ---------- AUTH, PROFILE, SEARCH & SUPPORT MODALS ----------
function openAuthModal(mode = 'login') {
  openModal(`
    <div style="display:flex;gap:8px;margin-bottom:18px;">
      <button class="pill-tab ${mode === 'login' ? 'active' : ''}" id="authTabLogin">Kirish</button>
      <button class="pill-tab ${mode === 'register' ? 'active' : ''}" id="authTabReg">Ro‘yxatdan o‘tish</button>
    </div>
    <h2 style="margin-bottom:6px;">${mode === 'login' ? 'Mutolaa hisobiga kirish' : 'Yangi hisob yaratish'}</h2>
    <p style="color:var(--text-muted);font-size:0.88rem;margin-bottom:16px;">Ma’lumotlaringiz Scrypt va HttpOnly JWT bilan SQL bazasida saqlanadi.</p>
    <form id="authForm" style="display:grid;gap:12px;">
      ${mode === 'register' ? '<input class="input" id="authName" placeholder="To‘liq ismingiz" required />' : ''}
      <input class="input" id="authEmail" type="email" placeholder="Elektron pochta" required />
      <input class="input" id="authPassword" type="password" placeholder="Parol (kamida 6 ta belgi)" required />
      <button class="btn btn-primary btn-md" type="submit">${mode === 'login' ? 'Kirish' : 'Ro‘yxatdan o‘tish'}</button>
    </form>
  `);

  document.getElementById('authTabLogin').onclick = () => openAuthModal('login');
  document.getElementById('authTabReg').onclick = () => openAuthModal('register');

  document.getElementById('authForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload = {
        email: document.getElementById('authEmail').value,
        password: document.getElementById('authPassword').value
      };
      if (mode === 'register') {
        payload.fullName = document.getElementById('authName').value;
        payload.preferredLang = state.lang;
      }
      const data = await api(endpoint, { method: 'POST', body: JSON.stringify(payload) });
      state.user = data.user;
      updateHeaderAuth();
      closeModal();
      showToast(`Xush kelibsiz, ${state.user.fullName}!`, 'success');
      if (state.user.role === 'admin') {
        navigate('admin');
      } else {
        renderCurrentView();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };
}

function openProfileModal() {
  if (!state.user) return openAuthModal('login');
  openModal(`
    <h2 style="margin-bottom:6px;">${escapeHtml(state.user.fullName)}</h2>
    <p style="color:var(--text-muted);margin-bottom:16px;">${escapeHtml(state.user.email)} • <span class="badge badge-purple">${escapeHtml(state.user.role)}</span></p>
    <form id="prefForm" style="display:grid;gap:12px;">
      <label style="font-size:0.88rem;font-weight:700;">Kunlik mutolaa maqsadi (daqiqa)</label>
      <input class="input" id="prefGoal" type="number" min="5" max="240" value="${state.user.dailyGoalMinutes}" />
      <button class="btn btn-primary btn-sm" type="submit" style="width:fit-content;">Saqlash</button>
    </form>
  `);
  document.getElementById('prefForm').onsubmit = async (e) => {
    e.preventDefault();
    const { user } = await api('/api/auth/preferences', {
      method: 'PATCH',
      body: JSON.stringify({ dailyGoalMinutes: Number(document.getElementById('prefGoal').value) })
    });
    state.user = { ...state.user, ...user };
    closeModal();
    showToast('Sozlamalar saqlandi!', 'success');
    renderCurrentView();
  };
}

function openSearchModal() {
  openModal(`
    <h3 style="margin-bottom:12px;">Tezkor Qidiruv</h3>
    <input class="input" id="quickSearchInp" placeholder="Kitob nomi, muallif yoki rukn..." autofocus />
    <div id="quickSearchResults" style="margin-top:14px;display:grid;gap:8px;"></div>
  `);
  const inp = document.getElementById('quickSearchInp');
  const resEl = document.getElementById('quickSearchResults');
  const update = () => {
    const q = inp.value.trim().toLowerCase();
    const matches = state.books.filter(
      (b) => !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
    ).slice(0, 6);
    resEl.innerHTML = matches
      .map(
        (b) => `
      <div class="panel" style="padding:12px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;" data-qs-book="${b.id}">
        <div><strong>${escapeHtml(b.title)}</strong> <small style="color:var(--text-muted)">— ${escapeHtml(b.author)}</small></div>
        <span class="badge badge-orange">${escapeHtml(b.genre)}</span>
      </div>
    `
      )
      .join('');
    resEl.querySelectorAll('[data-qs-book]').forEach((row) => {
      row.onclick = () => openBookModal(Number(row.dataset.qsBook));
    });
  };
  inp.oninput = update;
  update();
}

function openSupportModal() {
  openModal(`
    <h2 style="margin-bottom:8px;">KitobPro Yordam Markazi</h2>
    <p style="color:var(--text-muted);font-size:0.88rem;margin-bottom:16px;">Murojaatingiz SQL bazasiga yoziladi va Admin panelida ko‘rinadi.</p>
    <form id="supportForm" style="display:grid;gap:10px;">
      <input class="input" id="supName" placeholder="Ismingiz" value="${escapeHtml(state.user?.fullName || '')}" required />
      <input class="input" id="supEmail" type="email" placeholder="Elektron pochta" value="${escapeHtml(state.user?.email || '')}" required />
      <input class="input" id="supSubject" placeholder="Mavzu" required />
      <textarea class="textarea" id="supMsg" rows="3" placeholder="Savol yoki taklifingiz..." required></textarea>
      <button class="btn btn-primary btn-md" type="submit">Yuborish</button>
    </form>
  `);
  document.getElementById('supportForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
      await api('/api/support', {
        method: 'POST',
        body: JSON.stringify({
          name: document.getElementById('supName').value,
          email: document.getElementById('supEmail').value,
          subject: document.getElementById('supSubject').value,
          message: document.getElementById('supMsg').value
        })
      });
      closeModal();
      showToast('Murojaatingiz qabul qilindi!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };
}

// ---------- RENDER ROUTER ----------
async function renderCurrentView() {
  const main = document.getElementById('appMain');
  if (state.view === 'home') renderHome(main);
  else if (state.view === 'library') renderLibrary(main);
  else if (state.view === 'shelf') await renderShelf(main);
  else if (state.view === 'orom') await renderOrom(main);
  else if (state.view === 'marra') await renderMarra(main);
  else if (state.view === 'davra') await renderDavra(main);
  else if (state.view === 'authors') renderAuthors(main);
  else if (state.view === 'admin') {
    window.location.href = '/admin';
  }
}

async function loadBooks() {
  const { books } = await api('/api/books');
  state.books = books;
}

async function init() {
  if (state.theme === 'dark') document.documentElement.classList.add('dark');

  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(el.dataset.nav);
    });
  });

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.lang = btn.dataset.lang;
      localStorage.setItem('kp_lang', state.lang);
      applyI18n();
      renderCurrentView();
    });
  });

  document.getElementById('themeToggleBtn').onclick = () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('kp_theme', state.theme);
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
  };

  document.getElementById('openSearchBtn').onclick = openSearchModal;
  document.getElementById('openSupportBtn').onclick = openSupportModal;
  document.getElementById('mobileAccountBtn').onclick = () => {
    if (state.user) openProfileModal();
    else openAuthModal('login');
  };

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearchModal();
    }
  });

  const [meRes] = await Promise.all([api('/api/auth/me'), loadBooks()]);
  state.user = meRes.user;
  updateHeaderAuth();
  applyI18n();

  const hashView = window.location.hash.replace('#', '');
  const validViews = ['home', 'library', 'shelf', 'orom', 'marra', 'davra', 'authors', 'admin'];
  state.view = validViews.includes(hashView) ? hashView : 'home';
  if (state.view === 'admin' && state.user?.role !== 'admin') state.view = 'home';
  setActiveNav(state.view);
  await renderCurrentView();
}

init().catch((err) => {
  console.error(err);
  showToast(err.message, 'error');
});
