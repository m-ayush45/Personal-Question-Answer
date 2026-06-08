# Personal Q&A Knowledge Base
### CSE Project | Web Application

---

## 📌 Project Overview

A fully client-side **Personal Q&A Knowledge Base** web application where users can store, search, and query their personal knowledge using AI assistance. Built with pure HTML, CSS, and JavaScript — no backend or build tools required.

---

## 🎯 Features

| Feature | Description |
|---|---|
| **Add Entries** | Save Q&A pairs with tags |
| **Edit / Delete** | Full CRUD operations |
| **Live Search** | Real-time keyword search across all entries |
| **Tag System** | Organize entries with comma-separated tags |
| **AI Assistant** | Ask questions using Claude AI over your knowledge base |
| **Export / Import** | Backup & restore as JSON |
| **Dashboard** | View stats, recent entries, tag cloud |
| **Responsive** | Works on desktop and mobile |
| **Keyboard Shortcuts** | Ctrl+K to search, Escape to close |

---

## 🏗️ Project Structure

```
qa-knowledge-base/
├── index.html      → Main HTML page (structure & views)
├── style.css       → All styles (CSS variables, dark theme)
├── app.js          → Application logic (CRUD, search, AI)
└── README.md       → This file
```

---

## 🔧 Tech Stack

- **HTML5** — Semantic structure, no frameworks
- **CSS3** — Custom properties, Grid, Flexbox, animations
- **Vanilla JavaScript (ES6+)** — DOM manipulation, localStorage, Fetch API
- **Anthropic Claude API** — AI-powered Q&A answering
- **Google Fonts** — Syne (display) + DM Mono (body)
- **localStorage** — Client-side persistent storage

---

## 🚀 How to Run

1. Open `index.html` in any modern browser
2. The app loads with 5 demo entries pre-seeded
3. To use **Ask AI**: an Anthropic API key must be available in the environment (handled automatically in Claude.ai artifacts)
4. Add your own entries via the **Add Entry** view

> **Note:** For the AI feature to work outside of Claude.ai, you need to proxy the Anthropic API or add a backend layer.

---

## 💡 Architecture Overview

```
┌────────────────────────────────────────────┐
│             BROWSER (Client-side)          │
│                                            │
│  index.html ──► style.css  (UI Layer)      │
│       │                                    │
│       └──► app.js          (Logic Layer)   │
│             │                              │
│             ├── localStorage  (Storage)    │
│             │                              │
│             └── Anthropic API (AI Layer)   │
└────────────────────────────────────────────┘
```

### Data Flow

```
User Input
    │
    ▼
Entry Saved to localStorage (as JSON)
    │
    ▼
User Asks Question (Ask AI view)
    │
    ▼
All entries sent as context to Claude API
    │
    ▼
AI Response + Relevant Source Links displayed
```

---

## 📊 Data Model

Each entry is stored as a JSON object:

```json
{
  "id": "unique_string_id",
  "question": "What is a closure in JavaScript?",
  "answer": "A closure is a function that retains access to its lexical scope...",
  "tags": ["javascript", "programming"],
  "createdAt": 1717000000000,
  "updatedAt": 1717000001000
}
```

The full database is stored in `localStorage` under the key `qa_knowledge_base`:

```json
{
  "entries": [ ...array of entry objects... ]
}
```

---

## 📁 Module Breakdown

### `index.html`
- Sidebar navigation
- 4 views: Dashboard, All Entries, Ask AI, Add Entry
- Modal for viewing/editing entries
- Search overlay

### `style.css`
- Dark theme with CSS custom properties
- Responsive layout (Sidebar + Main)
- Animations: modal fade-in, loader dots, card hover
- Mobile support via media queries

### `app.js`
- `loadDB()` / `saveDB()` — localStorage persistence
- `switchView()` — client-side SPA routing
- `saveEntry()` / `editEntry()` / `deleteEntry()` — CRUD
- `renderHome()` / `renderEntries()` — dynamic DOM rendering
- `askAI()` — Anthropic API integration
- `liveSearch()` — real-time search with highlighting
- `exportData()` / `importData()` — JSON backup/restore
- `seedDemo()` — pre-loads 5 demo entries on first launch

---

## 🎨 UI Components

1. **Sidebar** — Navigation, stats counter, export/import
2. **Top Bar** — Global search (Ctrl+K), New Entry button
3. **Dashboard** — Stat cards, recent entries, tag cloud
4. **Entry Cards** — Q preview, answer snippet, tags, date
5. **Modal** — Full Q&A view with edit/delete actions
6. **Ask AI Box** — Textarea + AI response panel with source links
7. **Add/Edit Form** — Question, Answer, Tags fields
8. **Toast Notifications** — Feedback on save/delete/export

---

## 🔮 Possible Enhancements

- [ ] Folder / Category grouping
- [ ] Rich text (Markdown) support in answers
- [ ] Bulk import from CSV
- [ ] Pin/favorite entries
- [ ] Dark/Light theme toggle
- [ ] PWA support (offline usage)
- [ ] Share entries via URL
- [ ] AI auto-tagging on save

---

## 👤 Author

CSE Student Project — Personal Q&A Knowledge Base  
Built with HTML + CSS + JavaScript + Claude AI
