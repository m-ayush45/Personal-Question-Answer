// ============================================
//   PERSONAL Q&A KNOWLEDGE BASE — app.js
// ============================================

// 👇 PASTE YOUR GROQ API KEY HERE 👇
const GROQ_API_KEY = 'YOUR_GROQ_API_KEY_HERE';
// ☝️ Get your free key at: https://console.groq.com

const STORAGE_KEY = 'qa_knowledge_base';
let db = loadDB();
let currentModalId = null;

// ─── DB HELPERS ───────────────────────────────
function loadDB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { entries: [] };
  } catch { return { entries: [] }; }
}

function saveDB() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  updateStats();
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ─── VIEW ROUTING ─────────────────────────────
function switchView(name, btn) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById('view-' + name).classList.add('active');

  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  else {
    const match = document.querySelector(`.nav-btn[data-view="${name}"]`);
    if (match) match.classList.add('active');
  }

  closeSearchOverlay();

  if (name === 'home') renderHome();
  if (name === 'entries') renderEntries();
  if (name === 'add') { clearForm(); document.getElementById('form-title').textContent = 'Add New Entry'; }
}

// ─── STATS ────────────────────────────────────
function updateStats() {
  const total = db.entries.length;
  const tags = getAllTags().length;
  document.getElementById('stat-total').textContent = total;
  document.getElementById('stat-tags').textContent = tags;
  document.getElementById('dc-total').textContent = total;
  document.getElementById('dc-tags').textContent = tags;
}

function getAllTags() {
  const set = new Set();
  db.entries.forEach(e => (e.tags || []).forEach(t => set.add(t)));
  return [...set];
}

// ─── HOME ─────────────────────────────────────
function renderHome() {
  const recent = [...db.entries].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
  const el = document.getElementById('recent-list');
  el.innerHTML = recent.length ? recent.map(entryCard).join('') : emptyState('No entries yet', 'Add your first Q&A pair!');

  const cloud = document.getElementById('tag-cloud');
  const tags = getAllTags();
  cloud.innerHTML = tags.length
    ? tags.map(t => `<span class="tag" onclick="filterByTag('${t}')">#${t}</span>`).join('')
    : '<span style="color:var(--text-muted);font-size:12px">No tags yet</span>';

  updateStats();
}

function filterByTag(tag) {
  switchView('entries', null);
  document.getElementById('tagFilter').value = tag;
  renderEntries();
}

// ─── ENTRIES ──────────────────────────────────
function renderEntries(searchVal) {
  const q = (searchVal !== undefined ? searchVal : document.getElementById('entrySearch').value).toLowerCase();
  const tag = document.getElementById('tagFilter').value;

  let entries = db.entries;
  if (q) entries = entries.filter(e =>
    e.question.toLowerCase().includes(q) || e.answer.toLowerCase().includes(q)
  );
  if (tag) entries = entries.filter(e => (e.tags || []).includes(tag));
  entries = [...entries].sort((a, b) => b.createdAt - a.createdAt);

  const el = document.getElementById('all-entries-list');
  el.innerHTML = entries.length ? entries.map(entryCard).join('') : emptyState('No entries found', 'Try a different search or add a new entry.');

  // Update tag filter dropdown
  const sel = document.getElementById('tagFilter');
  const cur = sel.value;
  const tags = getAllTags();
  sel.innerHTML = '<option value="">All Tags</option>' + tags.map(t => `<option value="${t}"${t === cur ? ' selected' : ''}>${t}</option>`).join('');
}

function entryCard(entry) {
  const tagsHtml = (entry.tags || []).map(t => `<span class="entry-tag">#${t}</span>`).join('');
  const date = new Date(entry.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  return `
    <div class="entry-card" onclick="openModal('${entry.id}')">
      <div>
        <div class="entry-q">${escHtml(entry.question)}</div>
        <div class="entry-a">${escHtml(entry.answer)}</div>
        <div class="entry-meta">${tagsHtml}</div>
      </div>
      <span class="entry-date">${date}</span>
    </div>`;
}

function emptyState(title, sub) {
  return `<div class="empty-state"><div class="empty-icon">◌</div><h3>${title}</h3><p>${sub}</p></div>`;
}

// ─── MODAL ────────────────────────────────────
function openModal(id) {
  const entry = db.entries.find(e => e.id === id);
  if (!entry) return;
  currentModalId = id;
  document.getElementById('modal-question').textContent = entry.question;
  document.getElementById('modal-answer').textContent = entry.answer;
  document.getElementById('modal-date').textContent = 'Added ' + new Date(entry.createdAt).toLocaleString();
  document.getElementById('modal-tags').innerHTML = (entry.tags || []).map(t => `<span class="tag">#${t}</span>`).join('');
  document.getElementById('modal-overlay').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
  currentModalId = null;
}

// ─── CRUD ─────────────────────────────────────
function saveEntry(event) {
  event.preventDefault();
  const id = document.getElementById('edit-id').value;
  const question = document.getElementById('f-question').value.trim();
  const answer = document.getElementById('f-answer').value.trim();
  const tagStr = document.getElementById('f-tags').value.trim();
  const tags = tagStr ? tagStr.split(',').map(t => t.trim().toLowerCase()).filter(Boolean) : [];

  if (id) {
    const idx = db.entries.findIndex(e => e.id === id);
    if (idx !== -1) {
      db.entries[idx] = { ...db.entries[idx], question, answer, tags, updatedAt: Date.now() };
      showToast('Entry updated!');
    }
  } else {
    db.entries.push({ id: generateId(), question, answer, tags, createdAt: Date.now() });
    showToast('Entry saved!');
  }

  saveDB();
  clearForm();
  switchView('entries', null);
}

function editEntry(id) {
  const entry = db.entries.find(e => e.id === id);
  if (!entry) return;
  closeModal();
  document.getElementById('edit-id').value = entry.id;
  document.getElementById('f-question').value = entry.question;
  document.getElementById('f-answer').value = entry.answer;
  document.getElementById('f-tags').value = (entry.tags || []).join(', ');
  document.getElementById('form-title').textContent = 'Edit Entry';
  switchView('add', null);
}

function deleteEntry(id) {
  if (!confirm('Delete this entry?')) return;
  db.entries = db.entries.filter(e => e.id !== id);
  saveDB();
  closeModal();
  renderEntries();
  showToast('Entry deleted.');
}

function clearForm() {
  document.getElementById('edit-id').value = '';
  document.getElementById('f-question').value = '';
  document.getElementById('f-answer').value = '';
  document.getElementById('f-tags').value = '';
}

// ─── ASK AI ───────────────────────────────────
async function askAI() {
  const question = document.getElementById('askInput').value.trim();
  if (!question) return;

  const answerArea = document.getElementById('ai-answer-area');
  const loading = document.getElementById('ai-loading');
  const errorBox = document.getElementById('ai-error');

  answerArea.classList.add('hidden');
  errorBox.classList.add('hidden');
  loading.classList.remove('hidden');

  try {
    if (db.entries.length === 0) throw new Error('Your knowledge base is empty. Add some Q&A entries first!');

    // Build knowledge base context
    const kbContext = db.entries.map((e, i) =>
      `Entry ${i + 1}:\nQ: ${e.question}\nA: ${e.answer}\nTags: ${(e.tags || []).join(', ')}`
    ).join('\n\n---\n\n');

    const systemPrompt = `You are a helpful assistant for a personal Q&A knowledge base. 
The user has stored the following knowledge entries:

${kbContext}

When the user asks a question:
1. Search through the knowledge base entries above
2. Provide a helpful, accurate answer based on the stored knowledge
3. If the question matches or relates to stored entries, cite them
4. If nothing relevant is found, say so honestly
5. Be concise but thorough`;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + GROQ_API_KEY
      },
      body: JSON.stringify({
       model: 'llama-3.3-70b-versatile',
        max_tokens: 1000,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: question }
        ]
      })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || 'API request failed. Check your Groq API key.');
    }

    const data = await response.json();
    const answerText = data.choices[0].message.content;

    // Find relevant source entries
    const lq = question.toLowerCase();
    const relevant = db.entries.filter(e =>
      e.question.toLowerCase().includes(lq) ||
      e.answer.toLowerCase().includes(lq) ||
      lq.split(' ').some(word => word.length > 3 && (
        e.question.toLowerCase().includes(word) || e.answer.toLowerCase().includes(word)
      ))
    ).slice(0, 3);

    document.getElementById('ai-answer-text').textContent = answerText;

    const sourcesEl = document.getElementById('ai-sources');
    if (relevant.length > 0) {
      sourcesEl.innerHTML = `
        <div class="ai-sources-label">Related Entries</div>
        ${relevant.map(e => `<div class="source-item" onclick="openModal('${e.id}')" style="cursor:pointer">${escHtml(e.question)}</div>`).join('')}
      `;
    } else {
      sourcesEl.innerHTML = '';
    }

    loading.classList.add('hidden');
    answerArea.classList.remove('hidden');

  } catch (err) {
    loading.classList.add('hidden');
    errorBox.classList.remove('hidden');
    errorBox.textContent = '⚠ ' + err.message;
  }
}

// ─── LIVE SEARCH ──────────────────────────────
function liveSearch(query) {
  const overlay = document.getElementById('search-overlay');
  const results = document.getElementById('search-results');

  if (!query || query.length < 2) {
    overlay.classList.add('hidden');
    return;
  }

  const q = query.toLowerCase();
  const matches = db.entries.filter(e =>
    e.question.toLowerCase().includes(q) || e.answer.toLowerCase().includes(q)
  ).slice(0, 8);

  if (matches.length === 0) {
    results.innerHTML = '<div style="padding:20px;text-align:center;color:var(--text-muted)">No results found</div>';
  } else {
    results.innerHTML = matches.map(e => `
      <div class="search-result-item" onclick="openModal('${e.id}'); closeSearchOverlay()">
        <div class="sr-q">${highlight(escHtml(e.question), query)}</div>
        <div class="sr-a">${escHtml(e.answer).slice(0, 80)}...</div>
      </div>`).join('');
  }

  overlay.classList.remove('hidden');
}

function highlight(text, query) {
  const re = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  return text.replace(re, '<span class="sr-highlight">$1</span>');
}

function closeSearchOverlay() {
  document.getElementById('search-overlay').classList.add('hidden');
  document.getElementById('globalSearch').value = '';
}

// ─── EXPORT / IMPORT ──────────────────────────
function exportData() {
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `knowledge-base-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Exported!');
}

function importData(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const imported = JSON.parse(e.target.result);
      if (imported.entries && Array.isArray(imported.entries)) {
        const count = imported.entries.length;
        if (confirm(`Import ${count} entries? This will merge with your existing entries.`)) {
          const existingIds = new Set(db.entries.map(e => e.id));
          const newEntries = imported.entries.filter(e => !existingIds.has(e.id));
          db.entries.push(...newEntries);
          saveDB();
          renderHome();
          showToast(`Imported ${newEntries.length} new entries!`);
        }
      } else {
        alert('Invalid file format.');
      }
    } catch { alert('Failed to parse JSON file.'); }
  };
  reader.readAsText(file);
  event.target.value = '';
}

// ─── SIDEBAR TOGGLE ───────────────────────────
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

// ─── UTILS ────────────────────────────────────
function escHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

let toastTimer;
function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.style.cssText = `
      position:fixed;bottom:24px;right:24px;
      background:var(--accent);color:var(--bg);
      padding:10px 20px;border-radius:8px;
      font-family:var(--font-display);font-weight:700;font-size:13px;
      z-index:9999;animation:toastIn 0.2s ease;
    `;
    document.head.insertAdjacentHTML('beforeend', '<style>@keyframes toastIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}</style>');
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.style.display = 'none'; }, 2500);
}

// ─── KEYBOARD SHORTCUTS ───────────────────────
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    document.getElementById('globalSearch').focus();
  }
  if (e.key === 'Escape') {
    closeModal();
    closeSearchOverlay();
  }
});

document.addEventListener('click', e => {
  const overlay = document.getElementById('search-overlay');
  const searchBar = document.querySelector('.search-bar');
  if (!overlay.classList.contains('hidden') && !overlay.contains(e.target) && !searchBar.contains(e.target)) {
    closeSearchOverlay();
  }
});

// ─── SEED DEMO DATA ───────────────────────────
function seedDemo() {
  if (db.entries.length > 0) return;
  const demos = [
    { question: "What is a closure in JavaScript?", answer: "A closure is a function that retains access to its lexical scope, even when the function is executed outside that scope. It 'closes over' variables from the surrounding context.", tags: ["javascript", "programming"] },
    { question: "What is the difference between == and === in JS?", answer: "== performs type coercion before comparison, so 1 == '1' is true. === (strict equality) checks both value and type, so 1 === '1' is false.", tags: ["javascript"] },
    { question: "What is Big O notation?", answer: "Big O notation describes the time/space complexity of an algorithm as input grows. Common complexities: O(1) constant, O(log n) logarithmic, O(n) linear, O(n²) quadratic.", tags: ["algorithms", "cs-basics"] },
    { question: "What is a REST API?", answer: "REST (Representational State Transfer) is an architectural style for APIs using HTTP methods: GET, POST, PUT, DELETE. It is stateless, client-server based, and uses URLs to identify resources.", tags: ["api", "web"] },
    { question: "What does CPU stand for?", answer: "CPU stands for Central Processing Unit. It is the primary component of a computer that executes instructions from programs.", tags: ["hardware", "cs-basics"] }
  ];
  demos.forEach(d => {
    db.entries.push({ id: generateId(), ...d, createdAt: Date.now() - Math.random() * 1e9 });
  });
  saveDB();
}

// ─── INIT ─────────────────────────────────────
seedDemo();
updateStats();
renderHome();