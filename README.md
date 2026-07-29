# Board Game Club Management System

Modern, mobile-first club tracker for seasonal leaderboards, XP, meetups, and rewards. Built with **React + Vite + Tailwind CSS**, hosted on **GitHub Pages**, with **Google Sheets** as the database and **Google Apps Script** as the only API layer.

The site is publicly viewable. Write operations (record results, add players, redeem XP, settings) require admin authentication. The frontend never edits Sheets directly.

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

### 5. Point the frontend at the API
Edit `public/config.js` and set:

- `window.__BGC_APPS_SCRIPT_URL__` to your deployed Apps Script Web App URL (`.../exec`)
- `window.__BGC_USE_MOCK__ = false`

Then rebuild and redeploy the site.

> All reads and writes go through Apps Script. Do not expose or edit the Sheet from the browser.

## Deploy to GitHub Pages

```bash
npm run deploy
```

This publishes `dist/` via `gh-pages`.

Then enable Pages on the `gh-pages` branch in the repo settings.

Routing uses `HashRouter`, so deep links work without special GitHub Pages rewrite rules.

Site URL shape:

`https://<user>.github.io/<repo>/`

## Architecture

```
Frontend (React) ──fetch──► Apps Script Web App ──► Google Sheets
     │                              │
  public reads                 validation,
  admin token writes           XP math, titles,
                               achievements, integrity
```

| Layer | Responsibility |
|-------|----------------|
| React app | UI, routing, admin session (token in `sessionStorage`) |
| Apps Script | Auth, business rules, sheet I/O, activity log |
| Google Sheets | Single source of truth |

### Sheet tabs

Players, Games, Meetups, Results, ResultPlayers, XPRedemptions, Titles, PlayerTitles, Achievements, PlayerAchievements, Seasons, Settings, ActivityLog

## Project structure

```
src/
  api/          # Apps Script client + mock backend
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
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run deploy` | Build + publish to GitHub Pages |

## Notes

- Searchable multi-selects in Admin prevent duplicate player/game picks by name lookup.
- Recording a result updates player XP/stats, game play counts, meetup aggregates, titles, achievements, and the activity feed in one request.
- CORS: the client POSTs with `Content-Type: text/plain` to avoid preflight issues against Apps Script.
