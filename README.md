# RIZZUP

**Stop overthinking. Start connecting.**

RIZZUP is a gamified social-confidence and approach tracker built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, and Lucide icons. All data is stored privately on your device (`localStorage`) with JSON export/import and PWA support.

## Features

- **Live Approach Coach ("About to Approach")** — Pick your spot (*Class*, *Street*, *Church*, *Cafe*, *Gym*, *Event*, or *Anywhere*), get tailored guidelines, shuffle natural conversation starters, launch a short ASAP countdown timer (`5s`/`10s`/`15s`), rate contacts out of 10 with tailored feedback, get encouragement after turn-downs or number exchanges, or get a tough-love wake-up roast to run it back if you froze.
- **Daily Approach Mission & Real Streaks** — Local-timezone streak engine (default quota: 2 approaches/day, customizable in Settings) that accurately recalculates after edits or deletions.
- **Daily Quota Notifications** — Optional browser notifications and in-app reminders at your chosen time when your daily quota isn't finished yet.
- **Fire Streak Celebration** — Framer Motion + CSS ember and rising flame celebration triggered on first daily quota completion, with escalating milestone variants for 3, 7, 14, 30, and 100-day streaks.
- **Private People Tracker** — Lightweight dating CRM with statuses (*Approached*, *Talking*, *Planning a date*, *Dating*, *Stopped talking*), filters, search, evolving notes/interaction history, archiving, and permanent deletion of linked records.
- **XP, Levels & Achievements** — Transparent XP system (+50 approach, +100 daily quota, +25 contact exchange, +25 daily challenge, +200 weekly challenge), 30-day consistency heatmap, and 9 unlockable achievements.
- **Privacy & Portability** — 100% local persistence, dark/light mode, sound & animation toggles, JSON backup export/import, streak reset, and full data wipe.

## Getting Started

Run the backend server and frontend dev server in two terminals:

```bash
npm install
npm run server
```

```bash
npm run dev
```

Or build and serve both frontend + backend together on port `4000`:

```bash
npm run build
npm start
```

## Desktop Downloads (macOS, Linux, Windows)

Pre-built desktop installers (`.dmg` for macOS Apple Silicon & Intel, `.AppImage` and `.deb` for Linux, `.exe` for Windows) are built automatically via GitHub Actions whenever a `v*` tag is pushed (or triggered manually under **Actions -> Build Desktop Releases**):

- Download the latest release at https://github.com/DavidDeez/rizzup/releases

Build locally for your OS:

```bash
npm run build:mac
npm run build:linux
npm run build:win
```
