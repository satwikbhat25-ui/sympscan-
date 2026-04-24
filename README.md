<<<<<<< HEAD
# SympScan++

SympScan++ is a modern, mobile-first React app featuring a WhatsApp-style **AI chat** experience with **offline-first storage**, **voice input**, and an **offline sync queue** that automatically retries when connectivity returns.

## Features

- **AI chat UI**: Left/right message bubbles, scrollable conversation, input + send button
- **Offline-first**: Messages persist locally via IndexedDB (Dexie)
- **Voice input**: дикtation-style input using the Web Speech API (where supported)
- **Offline sync queue**: Unsynced messages are queued while offline and automatically synced when back online
- **Status indicators**: Online / Offline / Syncing / Queued status shown in the chat header

## Tech stack

- **React** (Vite)
- **React Router** (routing)
- **Tailwind CSS** (UI styling)
- **Dexie** (IndexedDB persistence)
- **Web Speech API** (voice-to-text; browser dependent)

## Project structure (frontend)

Key folders:

- `src/pages/`: route pages (`Home.jsx`, `Chat.jsx`)
- `src/components/chat/`: chat UI component (`ChatUI.jsx`)
- `src/hooks/`: reusable hooks (`useSpeech.js`, `useOfflineSync.js`)
- `src/db/`: IndexedDB/Dexie setup (`dexie.js`)

## Setup

Prerequisites:
- **Node.js** (LTS recommended)
- **npm**

Install dependencies:

```bash
cd frontend/sympscan
npm install
```

## How to run

Start the dev server:

```bash
cd frontend/sympscan
npm run dev
```

Build for production:

```bash
cd frontend/sympscan
npm run build
```

Preview the production build:

```bash
cd frontend/sympscan
npm run preview
```

## Routes

- **`/`**: Home
- **`/chat`**: Chat page (AI chat UI + offline + voice + sync status)

## Screenshots

Add screenshots/gifs here:

- `docs/screenshots/home.png`
- `docs/screenshots/chat.png`

---

### Notes

- **Voice input support varies by browser**. If unsupported or permission is denied, the UI will show an error message.
- The “sync” step is currently a **mock** function (placeholder) and can be replaced with a real API call when a backend is available.
=======
# sympscan++
An offline-first, voice-driven AI assistant designed to bridge the rural healthcare gap in India through preliminary symptom analysis.
>>>>>>> 75aaab1c8354a9fdda4ea7f6ad729cc43e4ee149
