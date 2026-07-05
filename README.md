# PromptVault

A modern Chrome Extension (Manifest V3) for saving, organizing, and reusing your best AI prompts — right from any webpage.

Built with **React + TypeScript + Tailwind CSS**, using the Chrome Storage, Context Menus, and Scripting APIs.

---

## ✨ Features

- **Prompt management** — save, edit, delete, search prompts. Organize with folders and tags. Import/export your whole vault as JSON.
- **Right-click "Save to PromptVault"** — select text on any page, right-click, and a small quick-save window opens with the text pre-filled.
- **Popup UI** — search, filter by folder/favorites, copy with one click, edit/delete inline.
- **Library dashboard** — a full-page view with sorting (date, title, usage count), grid/list toggle, and folder sidebar.
- **Quick actions** — copy to clipboard, insert directly into the text field you're currently focused on, star as favorite.
- **100% local** — all data lives in `chrome.storage.local` on your machine. Nothing is sent to a server.

---

## 📁 File structure

```
promptvault/
├── public/
│   ├── manifest.json          # MV3 manifest
│   └── icons/                 # 16/48/128 px extension icons
├── src/
│   ├── background/
│   │   └── index.ts           # Service worker: context menu + quick-save window
│   ├── content/
│   │   └── index.ts           # Injected into pages: inserts prompt into focused field
│   ├── popup/
│   │   ├── main.tsx
│   │   └── App.tsx            # Toolbar popup (search, quick actions, add/edit)
│   ├── library/
│   │   ├── main.tsx
│   │   └── App.tsx            # Full-page dashboard (sort, folders, import/export)
│   ├── quicksave/
│   │   ├── main.tsx
│   │   └── App.tsx            # Small window opened from the right-click menu
│   ├── components/            # Shared UI: PromptCard, PromptForm, Modal, Sidebar, icons...
│   ├── lib/
│   │   ├── types.ts           # Prompt / Folder / message types
│   │   ├── storage.ts         # chrome.storage.local wrapper (CRUD, import/export)
│   │   ├── useVault.ts        # React hook that keeps data in sync across surfaces
│   │   └── utils.ts
│   └── styles/
│       └── globals.css        # Tailwind + design tokens + self-hosted Fredoka/Inter fonts
├── popup.html
├── library.html
├── quicksave.html
├── vite.config.ts             # Builds popup/library/quicksave (HTML + React)
├── vite.background.config.ts  # Builds background.ts as an ES module service worker
├── vite.content.config.ts     # Builds content.ts as a self-contained IIFE
├── tsconfig.json
└── package.json
```

---

## 🚀 Installation

### Option A — Load the pre-built extension (fastest)

1. Unzip the provided `promptvault-dist.zip`.
2. Open Chrome and go to `chrome://extensions`.
3. Turn on **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the unzipped folder.
5. Pin **PromptVault** from the extensions toolbar icon for quick access.

### Option B — Build it yourself from source

Requires [Node.js](https://nodejs.org) 18+.

```bash
# 1. Install dependencies
npm install

# 2. Build the extension (popup + library + quicksave + background + content script)
npm run build

# 3. Load it in Chrome
#    chrome://extensions → enable "Developer mode" → "Load unpacked" → select the /dist folder
```

To type-check without building:

```bash
npm run type-check
```

There is no dev-server "watch" mode wired up for the extension context (Chrome extensions need a real build to load), so after any code change, re-run `npm run build` and click the refresh icon on the extension card at `chrome://extensions`.

---

## 🧠 How the pieces fit together

- **Right-click save** — `background.ts` registers a `contextMenus` entry that only appears when text is selected. On click, it stashes the selection in `chrome.storage.session` and opens `quicksave.html` in a small popup window, which reads the stashed text on load.
- **Insert into page** — the popup sends a `INSERT_PROMPT` runtime message to the content script running in the active tab, which writes the text into whatever input, textarea, or contenteditable element currently has focus.
- **Data sync** — every extension surface (popup, library, quick-save) reads/writes the same `chrome.storage.local` keys and listens for `chrome.storage.onChanged`, so edits made in one surface show up instantly in the others.
- **Import/export** — the library page's Export button downloads a JSON snapshot of your prompts + folders; Import merges a JSON file back in (regenerating IDs to avoid collisions).

---

## 🔒 Permissions used

| Permission | Why |
|---|---|
| `storage` | Persist prompts/folders locally, and pass selected text to the quick-save window |
| `contextMenus` | Add the "Save to PromptVault" right-click item |
| `activeTab` / `scripting` | Insert a prompt into the page you're currently on |
| `host_permissions: <all_urls>` | The content script needs to run on any site so "insert into page" works everywhere |

No network requests are made by the extension — fonts are bundled locally and all data stays on-device.
