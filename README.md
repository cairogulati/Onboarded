# Board Game Club Management System

Modern, mobile-first club tracker for seasonal leaderboards, XP, meetups, and rewards. Built with **React + Vite + Tailwind CSS**, hosted on **GitHub Pages**, with **Google Sheets** as the database.

The site is publicly viewable via **published Sheet CSVs** (fast reads). Write operations (record results, add players, redeem XP, settings) go through **Google Apps Script** with admin authentication.

## Features

- **Home dashboard** — season podium, activity feed, upcoming meetup, club stats
- **Seasonal leaderboard** — XP rankings per season with titles
- **Player directory & profiles** — lifetime/spendable XP, win rate, favorites, achievements, activity
- **Meetup history** — schedule and game results per night
- **Rewards** — titles, achievements, redemption rate, spendable balances
- **Admin dashboard** — fast “record game” flow with searchable dropdowns, XP preview, and auto-updated stats

### XP rules

| Difficulty | Participation | Win bonus |
|------------|---------------|-----------|
| Easy       | 10            | +15       |
| Medium     | 15            | +25       |
| Hard       | 25            | +40       |
| Expert     | 40            | +60       |

- **Lifetime XP** only increases  
- **Spendable XP** increases with earnings and decreases only on redemption for meetup discounts  

Rates are configurable in Admin → Settings.

## Quick start (demo / mock data)

No Google setup required — the app ships with rich mock data.

```bash
npm install
npm run dev
```

Open the local URL, explore public pages, then sign in at **Admin** with password `admin123`.

## Connect Google Sheets + Apps Script

### 1. Create the spreadsheet

1. Create a new [Google Sheet](https://sheets.google.com).
2. **Extensions → Apps Script**.
3. Delete the default `Code.gs` content.
4. Create files matching `apps-script/` in this repo and paste each file’s contents:
   - `Code.gs`
   - `Helpers.gs`
   - `Auth.gs`
   - `Api.gs`
   - `Writes.gs`
   - `Setup.gs`
5. Save the project.

### 2. Initialize schema

1. In the Apps Script editor, select `setupSpreadsheet` → **Run**.
2. Authorize the script when prompted.
3. Confirm sheets were created (Players, Games, Meetups, Results, etc.) and titles/achievements were seeded.

### 3. Set admin password

1. Apps Script → **Project Settings** → **Script properties**.
2. Add property:
   - Key: `ADMIN_PASSWORD`
   - Value: your secret password

### 4. Deploy the Web App

1. **Deploy → New deployment**.
2. Type: **Web app**.
3. Execute as: **Me**.
4. Who has access: **Anyone**.
5. Deploy and copy the Web App URL (`…/exec`).

Re-deploy (New version) whenever you change Apps Script code.

### 5. Publish the spreadsheet (public reads)

1. Open the club Google Sheet → **Share** → **Anyone with the link** → **Viewer**.
2. **File → Share → Publish to web** → Entire document → **Publish**.
3. Copy the published link (`…/spreadsheets/d/e/2PACX-…/pubhtml`).
4. Click each sheet tab and note the `#gid=` from the browser URL.

### 6. Point the frontend at Sheets + Apps Script

Edit `public/config.js` and set:

- `window.__BGC_APPS_SCRIPT_URL__` — Apps Script Web App URL (`.../exec`) for **admin writes / login only**
- `window.__BGC_SHEETS_PUBLISH_ID__` — the `2PACX-…` segment from the publish link
- `window.__BGC_SHEET_GIDS__` — gid for each tab (`Players`, `Games`, …)
- `window.__BGC_USE_MOCK__ = false`

Then rebuild and redeploy the site.

> Until publish ID + gids are filled in, the app falls back to Apps Script for reads.
> Publishing makes sheet data world-readable — avoid putting secrets in the sheet. Player emails are omitted from the public UI.

## Deploy to GitHub Pages (first time)

1. Run `npm run build` locally (refreshes the `docs/` folder).
2. Upload/push the **entire project** to GitHub (include `docs/`; skip `node_modules`).
3. Repo **Settings → Pages** → Deploy from branch → `main` → **`/` (root)** or **`/docs`** → Save.
4. Open `https://<you>.github.io/Onboarded/`.

The root `index.html` is a tiny redirect into `docs/` (the real built app). That way even if Pages is set to repo root, you will not get the blank `/src/main.tsx` error.

Local development uses `index.dev.html` via `npm run dev` — do not replace the redirect `index.html` with the Vite entry.

### After you change the app later

```bash
npm run build
```

Commit/upload the updated `docs/` folder with your source changes.

Routing uses `HashRouter`. Site URL: `https://<user>.github.io/Onboarded/`

## Architecture

```
Frontend (React) ──CSV──► Published Google Sheets   (public reads)
                 ──POST──► Apps Script Web App ──► Sheets  (admin writes)
```

| Layer | Responsibility |
|-------|----------------|
| React app | UI, CSV joins (leaderboard, favorites, …), admin session |
| Published CSVs | Fast public reads |
| Apps Script | Auth, validation, XP math, titles/achievements, writes |
| Google Sheets | Single source of truth |

### Sheet tabs

Players, Games, Meetups, Results, ResultPlayers, XPRedemptions, Titles, PlayerTitles, Achievements, PlayerAchievements, Seasons, Settings, ActivityLog

## Project structure

```
src/
  api/          # CSV sheet reads + Apps Script writes + mock backend
  components/   # Shared UI (avatar, XP bar, searchable selects, …)
  contexts/     # Admin auth
  pages/        # Home, Leaderboard, Players, Meetups, Rewards, Admin
  types/        # Shared TypeScript models
apps-script/    # Google Apps Script source (copy into the editor)
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Local development |
| `npm run build` | Production build + refresh `docs/` for GitHub Pages |
| `npm run preview` | Preview production build |
| `npm run deploy` | Build + publish `docs/` via gh-pages (optional) |

## Notes

- Searchable multi-selects in Admin prevent duplicate player/game picks by name lookup.
- Recording a result updates player XP/stats, game play counts, meetup aggregates, titles, achievements, and the activity feed in one request.
- CORS: the client POSTs with `Content-Type: text/plain` to avoid preflight issues against Apps Script.
