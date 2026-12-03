const state = {
  user: null,
  tab: 'overview',
  bookFilters: { q: '', language: '', status: '' },
  books: [],
  editingBook: null,
  selectedQuizBookId: null
};

const TAB_TITLES = {
  overview: 'Overview & Quick Stats',
  books: 'Books & Content Manager',
  payments: 'Payment & VIP Approval Queue',
  quizzes: 'Reading Marathons & Book Quizzes'
};

function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toast(msg, type = 'info') {
  const root = document.getElementById('toastRoot');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  root.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

async function api(url, opts = {}) {
  const res = await fetch(url, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    ...opts
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

function openModal(html) {
  const root = document.getElementById('modalRoot');
  root.innerHTML = `<div class="modal-box"><button class="modal-close" id="mClose">✕</button>${html}</div>`;
  root.classList.remove('hidden');
  document.getElementById('mClose').onclick = closeModal;
  root.onclick = (e) => { if (e.target === root) closeModal(); };
}

function closeModal() {
  const root = document.getElementById('modalRoot');
  root.classList.add('hidden');
  root.innerHTML = '';
}

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function uploadMediaFile(file) {
  const contentBase64 = await readFileAsBase64(file);
  return api('/api/admin/upload', {
    method: 'POST',
    body: JSON.stringify({ filename: file.name, contentBase64 })
  });
}

function switchTab(tab) {
  state.tab = tab;
  document.getElementById('pageTitle').textContent = TAB_TITLES[tab] || 'Admin';
  document.querySelectorAll('.side-link').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  document.getElementById('adminSidebar').classList.remove('open');
  renderTab();
}

// ---------------- TAB 1: OVERVIEW & QUICK STATS ----------------
async function renderOverview(el) {
  const { overview, recentPayments, recentUsers } = await api('/api/admin/overview');
  const pill = document.getElementById('sidebarPendingPill');
  pill.textContent = overview.pendingPayments;
  pill.classList.toggle('hidden', overview.pendingPayments === 0);

  el.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">Total Registered Users</div>
        <div class="stat-value">${overview.totalUsers}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Active VIP / Supporter Users</div>
        <div class="stat-value" style="color:var(--purple);">${overview.activeVipUsers}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Published Books</div>
        <div class="stat-value" style="color:var(--success);">${overview.totalPublishedBooks}</div>
      </div>
      <div class="stat-card ${overview.pendingPayments > 0 ? 'highlight' : ''}">
        <div class="stat-label">Pending Payment Approvals</div>
        <div class="stat-value" style="color:${overview.pendingPayments > 0 ? 'var(--brand)' : 'inherit'};">${overview.pendingPayments}</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="panel">
        <div class="panel-header">
          <h3>Recent Payment Requests (Latest 5)</h3>
          <button class="btn btn-secondary btn-sm" id="goPaymentsBtn">Review Queue →</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>User</th><th>Plan</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>
              ${recentPayments.map((p) => `
                <tr>
                  <td><strong>${esc(p.full_name)}</strong><br/><small style="color:var(--muted)">${esc(p.telegram_handle || p.email)}</small></td>
                  <td>${esc(p.plan_type)}</td>
                  <td>${Number(p.amount_uzs).toLocaleString()} UZS</td>
                  <td><span class="badge ${p.status === 'approved' ? 'badge-green' : p.status === 'rejected' ? 'badge-red' : 'badge-orange'}">${esc(p.status)}</span></td>
                </tr>
              `).join('') || '<tr><td colspan="4">No payment requests yet.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <h3>Newly Registered Users (Latest 5)</h3>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>User</th><th>Role</th><th>VIP</th><th>Joined</th></tr></thead>
            <tbody>
              ${recentUsers.map((u) => `
                <tr>
                  <td><strong>${esc(u.full_name)}</strong><br/><small style="color:var(--muted)">${esc(u.email)}</small></td>
                  <td><span class="badge badge-purple">${esc(u.role)}</span></td>
                  <td>${u.is_vip ? '<span class="badge badge-green">VIP</span>' : '<span class="badge badge-gray">Free</span>'}</td>
                  <td><small>${new Date(u.created_at).toLocaleDateString()}</small></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  document.getElementById('goPaymentsBtn').onclick = () => switchTab('payments');
}

// ---------------- TAB 2: BOOKS & CONTENT MANAGER ----------------
async function renderBooksTab(el) {
  const params = new URLSearchParams();
  if (state.bookFilters.q) params.set('q', state.bookFilters.q);
  if (state.bookFilters.language) params.set('language', state.bookFilters.language);
  if (state.bookFilters.status) params.set('status', state.bookFilters.status);

  const { books } = await api(`/api/admin/books?${params.toString()}`);
  state.books = books;

  el.innerHTML = `
    <div class="panel">
      <div class="panel-header">
        <h3>Books Data Table (${books.length})</h3>
        <button class="btn btn-primary btn-md" id="addBookBtn">+ Add New Book</button>
      </div>
      <div class="form-grid" style="margin-bottom:16px;">
        <input class="input" id="bfQuery" placeholder="Search title or author..." value="${esc(state.bookFilters.q)}" />
        <select class="select" id="bfLang">
          <option value="">All Languages (UZ / RU / EN)</option>
          <option value="UZ" ${state.bookFilters.language === 'UZ' ? 'selected' : ''}>UZ</option>
          <option value="RU" ${state.bookFilters.language === 'RU' ? 'selected' : ''}>RU</option>
          <option value="EN" ${state.bookFilters.language === 'EN' ? 'selected' : ''}>EN</option>
        </select>
        <select class="select" id="bfStatus">
          <option value="">All Statuses</option>
          <option value="published" ${state.bookFilters.status === 'published' ? 'selected' : ''}>Published</option>
          <option value="draft" ${state.bookFilters.status === 'draft' ? 'selected' : ''}>Draft</option>
        </select>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Title & Author</th>
              <th>Lang</th>
              <th>Status</th>
              <th>Access</th>
              <th>Audio</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${books.map((b) => `
              <tr>
                <td>
                  <div style="display:flex;align-items:center;gap:10px;">
                    ${b.coverUrl ? `<img src="${esc(b.coverUrl)}" alt="${esc(b.title)}" style="width:38px;height:52px;object-fit:cover;border-radius:6px;border:1px solid var(--border);flex-shrink:0;" />` : ''}
                    <div>
                      <strong>${esc(b.title)}</strong> ${b.isFeatured ? '<span class="badge badge-purple">★ Featured</span>' : ''}<br/>
                      <small style="color:var(--muted)">${esc(b.author)} • ${esc(b.genre)} (${b.releaseYear || '—'})</small>
                    </div>
                  </div>
                </td>
                <td><span class="badge badge-gray">${esc(b.langCode)}</span></td>
                <td><span class="badge ${b.status === 'published' ? 'badge-green' : 'badge-gray'}">${esc(b.status)}</span></td>
                <td>${b.isPremium ? '<span class="badge badge-orange">VIP Only</span>' : '<span class="badge badge-green">Free</span>'}</td>
                <td>${b.chapters.length} ch.</td>
                <td>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button class="btn btn-secondary btn-sm" data-edit-book="${b.id}">Edit</button>
                    ${b.status === 'published' ? `<button class="btn btn-warning btn-sm" data-unpub-book="${b.id}">Unpublish Immediately</button>` : ''}
                    <button class="btn btn-danger btn-sm" data-del-book="${b.id}">Delete</button>
                  </div>
                </td>
              </tr>
            `).join('') || '<tr><td colspan="6">No matching books found.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('addBookBtn').onclick = () => openBookFormModal(null);
  document.getElementById('bfQuery').oninput = (e) => {
    state.bookFilters.q = e.target.value;
    renderBooksTab(el).then(() => {
      const i = document.getElementById('bfQuery');
      i.focus();
      i.setSelectionRange(i.value.length, i.value.length);
    });
  };
  document.getElementById('bfLang').onchange = (e) => { state.bookFilters.language = e.target.value; renderBooksTab(el); };
  document.getElementById('bfStatus').onchange = (e) => { state.bookFilters.status = e.target.value; renderBooksTab(el); };

  el.querySelectorAll('[data-edit-book]').forEach((btn) => {
    btn.onclick = () => openBookFormModal(books.find((b) => b.id === Number(btn.dataset.editBook)));
  });
  el.querySelectorAll('[data-unpub-book]').forEach((btn) => {
    btn.onclick = async () => {
      await api(`/api/admin/books/${btn.dataset.unpubBook}/unpublish`, { method: 'PATCH' });
      toast('Book unpublished immediately (moved to Draft)', 'success');
      renderBooksTab(el);
    };
  });
  el.querySelectorAll('[data-del-book]').forEach((btn) => {
    btn.onclick = async () => {
      if (!confirm('Permanently delete this book and its audio chapters?')) return;
      await api(`/api/admin/books/${btn.dataset.delBook}`, { method: 'DELETE' });
      toast('Book deleted', 'success');
      renderBooksTab(el);
    };
  });
}

function openBookFormModal(book) {
  const isEdit = Boolean(book);
  let chapters = book?.chapters?.length
    ? book.chapters.map((c) => ({ chapterNumber: c.chapter_number, title: c.title, audioUrl: c.audio_url }))
    : [{ chapterNumber: 1, title: '', audioUrl: '' }];
  let coverUrl = book?.coverUrl || '';
  let ebookUrl = book?.ebookUrl || '';
  let fullText = book?.sampleText || '';

  openModal(`
    <h2 style="margin-bottom:14px;">${isEdit ? 'Edit Book' : 'Add New Book'}</h2>
    <form id="bookForm" style="display:grid;gap:14px;">
      <div class="form-grid">
        <div class="field"><label>Title *</label><input class="input" id="bkTitle" value="${esc(book?.title || '')}" required /></div>
        <div class="field"><label>Author *</label><input class="input" id="bkAuthor" value="${esc(book?.author || '')}" required /></div>
        <div class="field"><label>Category / Genre *</label><input class="input" id="bkGenre" value="${esc(book?.genre || 'Badiiy adabiyot')}" required /></div>
        <div class="field">
          <label>Language *</label>
          <select class="select" id="bkLang">
            <option value="UZ" ${book?.langCode === 'UZ' ? 'selected' : ''}>UZ</option>
            <option value="RU" ${book?.langCode === 'RU' ? 'selected' : ''}>RU</option>
            <option value="EN" ${book?.langCode === 'EN' ? 'selected' : ''}>EN</option>
          </select>
        </div>
        <div class="field"><label>Release Year</label><input class="input" id="bkYear" type="number" value="${book?.releaseYear || 2024}" /></div>
      </div>

      <div class="field"><label>Description *</label><textarea class="textarea" id="bkDesc" rows="3" required>${esc(book?.synopsis || '')}</textarea></div>

      <div class="form-grid">
        <div class="field">
          <label>Cover Image Upload (.png, .jpg, .webp)</label>
          <input class="input" type="file" id="bkCoverFile" accept="image/*" />
          <small id="bkCoverNote" style="color:var(--muted)">${coverUrl ? `Uploaded: ${esc(coverUrl)}` : 'Optional'}</small>
        </div>
        <div class="field">
          <label>E-book File Upload (.epub, .pdf, .txt — extracts whole book!)</label>
          <input class="input" type="file" id="bkEbookFile" accept=".epub,.pdf,.txt" />
          <small id="bkEbookNote" style="color:var(--muted)">${ebookUrl ? `Uploaded: ${esc(ebookUrl)}` : 'Uploads & extracts entire book into database'}</small>
        </div>
      </div>

      <div class="field">
        <label>Full Book Content (auto-filled when you upload .pdf / .epub / .txt)</label>
        <textarea class="textarea" id="bkFullText" rows="5" placeholder="Upload a book file above or paste the full book text here...">${esc(fullText)}</textarea>
      </div>

      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong style="font-size:0.9rem;">Audio Chapters Repeater (.mp3 / .m4a)</strong>
          <button type="button" class="btn btn-secondary btn-sm" id="addChapterBtn">+ Add Chapter</button>
        </div>
        <div id="chaptersContainer"></div>
      </div>

      <div class="form-grid" style="background:#f8fafc;padding:12px;border-radius:10px;border:1px solid var(--border);">
        <div class="field">
          <label>Status</label>
          <select class="select" id="bkStatus">
            <option value="published" ${book?.status === 'published' ? 'selected' : ''}>Published</option>
            <option value="draft" ${book?.status === 'draft' ? 'selected' : ''}>Draft</option>
          </select>
        </div>
        <div class="field">
          <label>Access Level</label>
          <select class="select" id="bkAccess">
            <option value="free" ${!book?.isPremium ? 'selected' : ''}>Free</option>
            <option value="vip" ${book?.isPremium ? 'selected' : ''}>VIP Only</option>
          </select>
        </div>
        <label style="display:flex;align-items:center;gap:8px;font-size:0.86rem;font-weight:700;padding-top:18px;">
          <input type="checkbox" id="bkFeatured" ${book?.isFeatured ? 'checked' : ''} /> Pin to Homepage Banner (is_featured)
        </label>
      </div>

      <button class="btn btn-primary btn-md" type="submit" id="saveBookBtn">${isEdit ? 'Save Changes' : 'Create Book'}</button>
    </form>
  `);

  const renderChapters = () => {
    const box = document.getElementById('chaptersContainer');
    box.innerHTML = chapters.map((ch, idx) => `
      <div class="chapter-row" data-ch-idx="${idx}">
        <input class="input" type="number" min="1" value="${ch.chapterNumber}" data-ch-num="${idx}" placeholder="#" />
        <input class="input" value="${esc(ch.title)}" data-ch-title="${idx}" placeholder="Chapter title..." />
        <input class="input" type="file" accept=".mp3,.m4a" data-ch-file="${idx}" />
        <div style="display:flex;gap:4px;">
          <button type="button" class="btn btn-secondary btn-sm" data-ch-up="${idx}">↑</button>
          <button type="button" class="btn btn-secondary btn-sm" data-ch-down="${idx}">↓</button>
          <button type="button" class="btn btn-danger btn-sm" data-ch-del="${idx}">✕</button>
        </div>
      </div>
    `).join('');

    box.querySelectorAll('[data-ch-num]').forEach((inp) => {
      inp.oninput = () => { chapters[Number(inp.dataset.chNum)].chapterNumber = Number(inp.value); };
    });
    box.querySelectorAll('[data-ch-title]').forEach((inp) => {
      inp.oninput = () => { chapters[Number(inp.dataset.chTitle)].title = inp.value; };
    });
    box.querySelectorAll('[data-ch-file]').forEach((inp) => {
      inp.onchange = async () => {
        const file = inp.files?.[0];
        if (!file) return;
        try {
          const up = await uploadMediaFile(file);
          chapters[Number(inp.dataset.chFile)].audioUrl = up.url;
          toast(`Uploaded ${file.name}`, 'success');
        } catch (err) { toast(err.message, 'error'); }
      };
    });
    box.querySelectorAll('[data-ch-up]').forEach((btn) => {
      btn.onclick = () => {
        const i = Number(btn.dataset.chUp);
        if (i > 0) { [chapters[i - 1], chapters[i]] = [chapters[i], chapters[i - 1]]; renderChapters(); }
      };
    });
    box.querySelectorAll('[data-ch-down]').forEach((btn) => {
      btn.onclick = () => {
        const i = Number(btn.dataset.chDown);
        if (i < chapters.length - 1) { [chapters[i + 1], chapters[i]] = [chapters[i], chapters[i + 1]]; renderChapters(); }
      };
    });
    box.querySelectorAll('[data-ch-del]').forEach((btn) => {
      btn.onclick = () => { chapters.splice(Number(btn.dataset.chDel), 1); renderChapters(); };
    });
  };
  renderChapters();

  document.getElementById('addChapterBtn').onclick = () => {
    chapters.push({ chapterNumber: chapters.length + 1, title: '', audioUrl: '' });
    renderChapters();
  };

  document.getElementById('bkCoverFile').onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const up = await uploadMediaFile(file);
      coverUrl = up.url;
      document.getElementById('bkCoverNote').textContent = `Uploaded: ${up.url}`;
      toast('Cover image uploaded', 'success');
    } catch (err) { toast(err.message, 'error'); }
  };

  document.getElementById('bkEbookFile').onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    document.getElementById('bkEbookNote').textContent = 'Uploading & extracting full book...';
    try {
      const up = await uploadMediaFile(file);
      ebookUrl = up.url;
      if (up.extractedText && up.extractedText.length > 0) {
        fullText = up.extractedText;
        document.getElementById('bkFullText').value = fullText;
        document.getElementById('bkEbookNote').textContent = `✓ Extracted ${up.charCount.toLocaleString()} chars from ${file.name}`;
        toast(`Whole book extracted (${up.charCount.toLocaleString()} chars)!`, 'success');
      } else {
        document.getElementById('bkEbookNote').textContent = `Uploaded: ${up.url}`;
        toast('E-book uploaded', 'success');
      }
    } catch (err) {
      document.getElementById('bkEbookNote').textContent = 'Upload failed';
      toast(err.message, 'error');
    }
  };

  document.getElementById('bookForm').onsubmit = async (e) => {
    e.preventDefault();
    const payload = {
      title: document.getElementById('bkTitle').value.trim(),
      author: document.getElementById('bkAuthor').value.trim(),
      genre: document.getElementById('bkGenre').value.trim(),
      langCode: document.getElementById('bkLang').value,
      releaseYear: Number(document.getElementById('bkYear').value),
      synopsis: document.getElementById('bkDesc').value.trim(),
      fullText: document.getElementById('bkFullText').value.trim(),
      coverUrl,
      ebookUrl,
      status: document.getElementById('bkStatus').value,
      isPremium: document.getElementById('bkAccess').value === 'vip',
      isFeatured: document.getElementById('bkFeatured').checked,
      chapters: chapters.filter((c) => c.title.trim())
    };
    try {
      if (isEdit) await api(`/api/admin/books/${book.id}`, { method: 'PUT', body: JSON.stringify(payload) });
      else await api('/api/admin/books', { method: 'POST', body: JSON.stringify(payload) });
      closeModal();
      toast(isEdit ? 'Book updated!' : 'Book created!', 'success');
      renderTab();
    } catch (err) {
      toast(err.message, 'error');
    }
  };
}

// ---------------- TAB 3: PAYMENT & VIP APPROVAL QUEUE ----------------
async function renderPaymentsTab(el) {
  const { payments } = await api('/api/admin/payments');

  el.innerHTML = `
    <div class="panel">
      <div class="panel-header">
        <h3>Payment & VIP Approval Queue (Manual Card Transfer Verification)</h3>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Plan Type</th>
              <th>Amount (UZS)</th>
              <th>Submitted</th>
              <th>Receipt</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${payments.map((p) => `
              <tr>
                <td><strong>${esc(p.full_name)}</strong><br/><small style="color:var(--muted)">${esc(p.email)} ${p.telegram_handle ? `• ${esc(p.telegram_handle)}` : ''}</small></td>
                <td>${esc(p.plan_type)}</td>
                <td><strong>${Number(p.amount_uzs).toLocaleString()} UZS</strong></td>
                <td><small>${new Date(p.created_at).toLocaleString()}</small></td>
                <td><img class="receipt-thumb" src="${esc(p.receipt_url)}" alt="Receipt" data-receipt-src="${esc(p.receipt_url)}" /></td>
                <td>
                  <span class="badge ${p.status === 'approved' ? 'badge-green' : p.status === 'rejected' ? 'badge-red' : 'badge-orange'}">${esc(p.status)}</span>
                  ${p.rejection_reason ? `<br/><small style="color:var(--danger)">${esc(p.rejection_reason)}</small>` : ''}
                </td>
                <td>
                  ${p.status === 'pending' ? `
                    <div style="display:flex;gap:6px;flex-wrap:wrap;">
                      <button class="btn btn-success btn-sm" data-approve-pay="${p.id}">Approve (30 Days)</button>
                      <button class="btn btn-danger btn-sm" data-reject-pay="${p.id}">Reject</button>
                    </div>
                  ` : '<small style="color:var(--muted)">Reviewed</small>'}
                </td>
              </tr>
            `).join('') || '<tr><td colspan="7">No payment requests found.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <h3>Manual User VIP Override</h3>
      </div>
      <div style="display:flex;gap:10px;margin-bottom:14px;">
        <input class="input" id="vipSearchInp" placeholder="Search user by email or Telegram handle (e.g. @jasur_dev)..." />
        <button class="btn btn-primary btn-md" id="vipSearchBtn">Search</button>
      </div>
      <div id="vipSearchResults"></div>
    </div>
  `;

  el.querySelectorAll('[data-receipt-src]').forEach((img) => {
    img.onclick = () => openModal(`<h3>Payment Receipt Screenshot</h3><img src="${esc(img.dataset.receiptSrc)}" style="width:100%;max-width:420px;display:block;margin:14px auto;border-radius:12px;" />`);
  });

  el.querySelectorAll('[data-approve-pay]').forEach((btn) => {
    btn.onclick = async () => {
      await api(`/api/admin/payments/${btn.dataset.approvePay}/approve`, { method: 'POST' });
      toast('Approved! User granted 30-day VIP access.', 'success');
      renderPaymentsTab(el);
    };
  });

  el.querySelectorAll('[data-reject-pay]').forEach((btn) => {
    btn.onclick = async () => {
      const reason = prompt('Enter rejection reason (shown in audit/record):');
      if (!reason) return;
      try {
        await api(`/api/admin/payments/${btn.dataset.rejectPay}/reject`, {
          method: 'POST',
          body: JSON.stringify({ reason })
        });
        toast('Payment rejected', 'success');
        renderPaymentsTab(el);
      } catch (err) { toast(err.message, 'error'); }
    };
  });

  const runVipSearch = async () => {
    const q = document.getElementById('vipSearchInp').value.trim();
    const { users } = await api(`/api/admin/users/search?q=${encodeURIComponent(q)}`);
    const box = document.getElementById('vipSearchResults');
    box.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead><tr><th>User</th><th>VIP Status</th><th>Expires</th><th>Override</th></tr></thead>
          <tbody>
            ${users.map((u) => `
              <tr>
                <td><strong>${esc(u.full_name)}</strong><br/><small>${esc(u.email)} ${u.telegram_handle ? `• ${esc(u.telegram_handle)}` : ''}</small></td>
                <td>${u.is_vip ? '<span class="badge badge-green">VIP Active</span>' : '<span class="badge badge-gray">Free</span>'}</td>
                <td><small>${u.vip_expires_at ? new Date(u.vip_expires_at).toLocaleDateString() : '—'}</small></td>
                <td>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button class="btn btn-primary btn-sm" data-vip-act="${u.id}" data-act="grant_30">Grant 30d</button>
                    <button class="btn btn-secondary btn-sm" data-vip-act="${u.id}" data-act="extend_30">+30d Extend</button>
                    <button class="btn btn-danger btn-sm" data-vip-act="${u.id}" data-act="revoke">Revoke</button>
                  </div>
                </td>
              </tr>
            `).join('') || '<tr><td colspan="4">No users found.</td></tr>'}
          </tbody>
        </table>
      </div>
    `;
    box.querySelectorAll('[data-vip-act]').forEach((b) => {
      b.onclick = async () => {
        await api(`/api/admin/users/${b.dataset.vipAct}/vip`, {
          method: 'PATCH',
          body: JSON.stringify({ action: b.dataset.act })
        });
        toast('User VIP status updated!', 'success');
        runVipSearch();
      };
    });
  };

  document.getElementById('vipSearchBtn').onclick = runVipSearch;
  runVipSearch();
}

// ---------------- TAB 4: READING MARATHONS & BOOK QUIZZES ----------------
async function renderQuizzesTab(el) {
  const [{ books }, { month, leaderboard }] = await Promise.all([
    api('/api/admin/books?status=published'),
    api('/api/admin/leaderboard')
  ]);
  if (!state.selectedQuizBookId && books.length) state.selectedQuizBookId = books[0].id;
  const { questions } = state.selectedQuizBookId
    ? await api(`/api/admin/quizzes?bookId=${state.selectedQuizBookId}`)
    : { questions: [] };

  el.innerHTML = `
    <div class="grid-2">
      <div class="panel">
        <div class="panel-header">
          <h3>Quiz Builder</h3>
        </div>
        <div class="field" style="margin-bottom:14px;">
          <label>Select Published Book</label>
          <select class="select" id="quizBookSel">
            ${books.map((b) => `<option value="${b.id}" ${b.id === state.selectedQuizBookId ? 'selected' : ''}>${esc(b.title)} — ${esc(b.author)}</option>`).join('')}
          </select>
        </div>

        <div style="background:#fff7ed;border:1px dashed #fb923c;padding:14px;border-radius:12px;margin-bottom:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <strong style="font-size:0.9rem;">⚡ Auto-Upload Test File (.txt, .csv, .json)</strong>
            <button type="button" class="btn btn-secondary btn-sm" id="dlTestTplBtn">Download Sample .txt</button>
          </div>
          <p style="font-size:0.78rem;color:var(--muted);margin-bottom:10px;">Upload a test file and BookPro will automatically parse all questions and turn them into a live Arena quiz for the selected book.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <input class="input" type="file" id="quizFileInput" accept=".txt,.csv,.json" style="flex:1 1 200px;" />
            <label style="display:flex;align-items:center;gap:6px;font-size:0.8rem;">
              <input type="checkbox" id="quizReplaceChk" /> Replace existing
            </label>
            <button type="button" class="btn btn-primary btn-sm" id="importQuizFileBtn">Auto-Import Test</button>
          </div>
        </div>

        <form id="quizForm" style="display:grid;gap:10px;background:#f8fafc;padding:14px;border-radius:12px;border:1px solid var(--border);margin-bottom:16px;">
          <input class="input" id="qzText" placeholder="Question text..." required />
          <div class="form-grid">
            <input class="input" id="qzOpt0" placeholder="Option A (0)" required />
            <input class="input" id="qzOpt1" placeholder="Option B (1)" required />
            <input class="input" id="qzOpt2" placeholder="Option C (2)" required />
            <input class="input" id="qzOpt3" placeholder="Option D (3)" required />
          </div>
          <div class="field">
            <label>Correct Option Index</label>
            <select class="select" id="qzCorrect">
              <option value="0">Option A (0)</option>
              <option value="1">Option B (1)</option>
              <option value="2">Option C (2)</option>
              <option value="3">Option D (3)</option>
            </select>
          </div>
          <button class="btn btn-primary btn-sm" type="submit" style="width:fit-content;">+ Add Question</button>
        </form>

        <div style="display:grid;gap:10px;">
          ${questions.map((q, idx) => `
            <div style="padding:12px;border:1px solid var(--border);border-radius:10px;">
              <div style="display:flex;justify-content:space-between;gap:8px;">
                <strong>${idx + 1}. ${esc(q.questionText)}</strong>
                <button class="btn btn-danger btn-sm" data-del-q="${q.id}">Delete</button>
              </div>
              <ol style="margin:6px 0 0 18px;font-size:0.84rem;color:var(--muted);">
                ${q.options.map((opt, oi) => `<li style="${oi === q.correctOptionIndex ? 'color:var(--success);font-weight:700;' : ''}">${esc(opt)} ${oi === q.correctOptionIndex ? '✓' : ''}</li>`).join('')}
              </ol>
            </div>
          `).join('') || '<p style="color:var(--muted)">No questions yet for this book.</p>'}
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <h3>Monthly Marathon Leaderboard (${esc(month)})</h3>
          <span class="badge badge-purple">Read-Only</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Rank</th><th>Reader</th><th>Quiz Score</th><th>Completed Books</th><th>Accuracy</th></tr></thead>
            <tbody>
              ${leaderboard.map((r, i) => `
                <tr>
                  <td><strong>#${i + 1}</strong></td>
                  <td><strong>${esc(r.full_name)}</strong><br/><small style="color:var(--muted)">${esc(r.telegram_handle || r.email)}</small></td>
                  <td><strong>${r.monthly_score}</strong></td>
                  <td>${r.completed_books}</td>
                  <td>${r.avg_accuracy}%</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  document.getElementById('quizBookSel').onchange = (e) => {
    state.selectedQuizBookId = Number(e.target.value);
    renderQuizzesTab(el);
  };

  document.getElementById('dlTestTplBtn').onclick = () => {
    const sample = `Q: Asarning bosh qahramoni kim?\nA) Otabek\nB) Homid\nC) Qutidor\nD) Zaynab\nAnswer: A\n\nQ: Voqealar qaysi shaharda boshlanadi?\nA) Buxoro\nB) Marg'ilon\nC) Samarqand\nD) Xiva\nAnswer: B\n`;
    const blob = new Blob([sample], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'bookpro-test-template.txt';
    a.click();
  };

  document.getElementById('importQuizFileBtn').onclick = async () => {
    const file = document.getElementById('quizFileInput').files?.[0];
    if (!file) return toast('Please choose a .txt, .csv, or .json test file first.', 'error');
    const content = await file.text();
    try {
      const res = await api('/api/admin/quizzes/import', {
        method: 'POST',
        body: JSON.stringify({
          bookId: state.selectedQuizBookId,
          filename: file.name,
          content,
          replaceExisting: document.getElementById('quizReplaceChk').checked
        })
      });
      toast(`Auto-imported ${res.importedCount} questions as a live test!`, 'success');
      renderQuizzesTab(el);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  document.getElementById('quizForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
      await api('/api/admin/quizzes', {
        method: 'POST',
        body: JSON.stringify({
          bookId: state.selectedQuizBookId,
          questionText: document.getElementById('qzText').value.trim(),
          options: [
            document.getElementById('qzOpt0').value.trim(),
            document.getElementById('qzOpt1').value.trim(),
            document.getElementById('qzOpt2').value.trim(),
            document.getElementById('qzOpt3').value.trim()
          ],
          correctOptionIndex: Number(document.getElementById('qzCorrect').value)
        })
      });
      toast('Question added!', 'success');
      renderQuizzesTab(el);
    } catch (err) { toast(err.message, 'error'); }
  };

  el.querySelectorAll('[data-del-q]').forEach((btn) => {
    btn.onclick = async () => {
      await api(`/api/admin/quizzes/${btn.dataset.delQ}`, { method: 'DELETE' });
      toast('Question deleted', 'success');
      renderQuizzesTab(el);
    };
  });
}

async function renderTab() {
  const el = document.getElementById('adminContent');
  el.innerHTML = '<div class="loading-box">Loading...</div>';
  try {
    if (state.tab === 'overview') await renderOverview(el);
    else if (state.tab === 'books') await renderBooksTab(el);
    else if (state.tab === 'payments') await renderPaymentsTab(el);
    else if (state.tab === 'quizzes') await renderQuizzesTab(el);
  } catch (err) {
    el.innerHTML = `<div class="panel" style="color:var(--danger);">Error: ${esc(err.message)}</div>`;
  }
}

async function init() {
  const { user } = await api('/api/auth/me');
  if (!user || !['admin', 'moderator'].includes(user.role)) {
    window.location.href = '/#login';
    return;
  }
  state.user = user;
  document.getElementById('adminUserBox').innerHTML = `<strong>${esc(user.fullName)}</strong><span>${esc(user.email)} (${esc(user.role)})</span>`;

  document.querySelectorAll('.side-link').forEach((btn) => {
    btn.onclick = () => switchTab(btn.dataset.tab);
  });

  document.getElementById('openSidebarBtn').onclick = () => document.getElementById('adminSidebar').classList.add('open');
  document.getElementById('closeSidebarBtn').onclick = () => document.getElementById('adminSidebar').classList.remove('open');
  document.getElementById('adminLogoutBtn').onclick = async () => {
    await api('/api/auth/logout', { method: 'POST' });
    window.location.href = '/';
  };

  renderTab();
}

init();
