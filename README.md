# HealthLens

**See your health clearly.**

HealthLens is a clean, premium personal health tracker for manually recording and
monitoring home health measurements — blood glucose, uric acid, total cholesterol,
weight, and blood pressure — with color-coded status and plain-text insights.

All data is stored locally in your browser via `localStorage`. No backend required.

## Features

- **Dashboard** — summary cards for your latest glucose, uric acid, cholesterol, and
  weight, each with value, unit, color-coded status, and last-recorded date, plus a
  personalized insights panel.
- **Add measurement** — record a reading with date/time, type, value (and diastolic
  for blood pressure), unit, context (general / fasting / after meal), and notes.
  Includes required-field validation.
- **History** — every record, newest first, filterable by type, with status, context,
  timestamp, notes, and per-record delete.
- **References** — the default reference ranges used to color-code readings.
- **Mobile-first** with a bottom navigation bar and a calm, medical-but-not-hospital
  aesthetic (navy / teal / soft green).
- **Language toggle** — Indonesian (default) and English, switchable from the top bar
  and remembered across sessions.
- **Dark theme toggle** — light/dark, defaulting to your system preference, with no
  flash of the wrong theme on load.
- **Backup & sync** (Settings, gear icon) — download/restore a `.json` backup, or
  sync to **Google Drive** using your private app folder. Restore supports
  *merge* (keep + add) or *replace*.

## Google Drive sync setup

Sync uses Google Identity Services with the `drive.appdata` scope — the app can
only ever see files it created in its own hidden folder, never the rest of your
Drive. Backups are stored as a single `healthlens-backup.json`.

To enable it, set `NEXT_PUBLIC_GOOGLE_CLIENT_ID` in `.env.local` to an OAuth 2.0
Web client ID whose "Authorized JavaScript origins" include your app's URL (e.g.
`http://localhost:3000`). See the comments in `.env.local` for the full steps. If
the variable is empty, the Drive card shows a "not configured" notice and the
local file export/import still works.

## Getting Started

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The app seeds three starter measurements on first launch so the dashboard isn't empty.

## Tech

- Next.js (App Router) + TypeScript
- Tailwind CSS v4
- `localStorage` persistence — measurements (`healthlens.measurements`),
  language (`healthlens.lang`), and theme (`healthlens.theme`)
- Class-based dark mode via Tailwind v4 `@custom-variant` + semantic color tokens
- No external chart libraries

## Structure

```
app/
  page.tsx           Dashboard
  add/page.tsx       Add measurement form
  history/page.tsx   History list + filter + delete
  references/page.tsx Reference ranges
  settings/page.tsx  Backup & Google Drive sync
components/           Reusable UI (cards, nav, badges, icons, hooks, settings)
lib/health.ts        Types, reference ranges, status logic, insights, storage
lib/i18n.ts          Indonesian + English dictionaries and translator
lib/backup.ts        Backup format, file export/import, restore (merge/replace)
lib/googleDrive.ts   Google Drive appdata sync via Google Identity Services
```

## Disclaimer

HealthLens is for tracking only and does not replace medical advice.
