// Runtime configuration for the deployed site.
// Edit this file, then run `npm run deploy` (or copy into docs/ via build).
//
// Architecture:
// - Public reads  → published Google Sheet CSVs (fast)
// - Admin writes  → Apps Script Web App only

window.__BGC_USE_MOCK__ = false;

// Apps Script Web App URL (`.../exec`) — used for login + admin writes only
window.__BGC_APPS_SCRIPT_URL__ = 'https://script.google.com/macros/s/AKfycbyZNYmzl_FqxqFVbJ0uYfqiaR0A3wSQKML4cTXKyErSI56YivgowyA0fAsQgmbzwAc/exec';

// Published sheet: https://docs.google.com/spreadsheets/d/e/2PACX-1vTkpMZ0LziduKl5AwJr1HY-Tp8Sm0lP5paujiDQCMcF0icYnf7K8tql1kQ2oTQaiIoZ1B40sKm7xcVi/pub
window.__BGC_SHEETS_PUBLISH_ID__ = '2PACX-1vTkpMZ0LziduKl5AwJr1HY-Tp8Sm0lP5paujiDQCMcF0icYnf7K8tql1kQ2oTQaiIoZ1B40sKm7xcVi';

window.__BGC_SHEET_GIDS__ = {
  Players: '1412502250',
  Games: '147528520',
  Meetups: '402703131',
  Results: '1010602313',
  ResultPlayers: '1390982513',
  XPRedemptions: '590797855',
  Titles: '1659840916',
  PlayerTitles: '2118909734',
  Achievements: '764168110',
  PlayerAchievements: '933437364',
  Seasons: '2004081117',
  Settings: '722704604',
  ActivityLog: '1960941159',
};
