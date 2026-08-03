import { parseCsv } from './csv';

export const SHEET_NAMES = [
  'Players',
  'Games',
  'Meetups',
  'Results',
  'ResultPlayers',
  'XPRedemptions',
  'Titles',
  'PlayerTitles',
  'Achievements',
  'PlayerAchievements',
  'Seasons',
  'Settings',
  'ActivityLog',
] as const;

export type SheetName = (typeof SHEET_NAMES)[number];
export type SheetTables = Record<SheetName, Record<string, string>[]>;

const AVATAR_COLORS = [
  '#132A4A', '#1C3D66', '#2F6FED', '#C9782A',
  '#0F766E', '#B45309', '#334155', '#7C3AED',
];

export const DEFAULT_XP_RATES = {
  easy: { participation: 10, winBonus: 15 },
  medium: { participation: 15, winBonus: 25 },
  hard: { participation: 25, winBonus: 40 },
  expert: { participation: 40, winBonus: 60 },
};

let cacheBust = 0;
let bundlePromise: Promise<SheetTables> | null = null;
let bundleAt = 0;
const BUNDLE_TTL_MS = 90_000;

export function getSheetId(): string | undefined {
  const fromWindow =
    typeof window !== 'undefined' ? window.__BGC_SHEET_ID__?.trim() : undefined;
  const fromEnv = (import.meta.env.VITE_SHEET_ID as string | undefined)?.trim();
  return fromWindow || fromEnv || undefined;
}

export function getPublishId(): string | undefined {
  const fromWindow =
    typeof window !== 'undefined' ? window.__BGC_SHEETS_PUBLISH_ID__?.trim() : undefined;
  const fromEnv = (import.meta.env.VITE_SHEETS_PUBLISH_ID as string | undefined)?.trim();
  return fromWindow || fromEnv || undefined;
}

export function getSheetGids(): Partial<Record<SheetName, string>> {
  if (typeof window !== 'undefined' && window.__BGC_SHEET_GIDS__) {
    return window.__BGC_SHEET_GIDS__;
  }
  return {};
}

export function hasCsvReadConfig(): boolean {
  // Sheet ID alone is enough (gviz CSV by tab name).
  if (getSheetId()) return true;
  const publishId = getPublishId();
  if (!publishId) return false;
  // Publish-to-web URLs need at least one gid.
  const gids = getSheetGids();
  return SHEET_NAMES.some((name) => Boolean(gids[name]?.trim()));
}

export function invalidateSheetTables() {
  cacheBust = Date.now();
  bundlePromise = null;
  bundleAt = 0;
}

function csvUrlFor(sheet: SheetName): string {
  const gids = getSheetGids();
  const gid = gids[sheet]?.trim();
  const publishId = getPublishId();
  const sheetId = getSheetId();
  const bust = cacheBust ? `&_=${cacheBust}` : '';

  if (publishId && gid) {
    return `https://docs.google.com/spreadsheets/d/e/${publishId}/pub?gid=${encodeURIComponent(gid)}&single=true&output=csv${bust}`;
  }
  if (sheetId && gid) {
    return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${encodeURIComponent(gid)}${bust}`;
  }
  if (sheetId) {
    return `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheet)}${bust}`;
  }
  throw new Error(
    `Sheet CSV not configured for "${sheet}". Set __BGC_SHEETS_PUBLISH_ID__ + __BGC_SHEET_GIDS__ (or __BGC_SHEET_ID__) in public/config.js`,
  );
}

async function fetchSheetRows(sheet: SheetName): Promise<Record<string, string>[]> {
  const url = csvUrlFor(sheet);
  const res = await fetch(url, { method: 'GET', redirect: 'follow', cache: 'no-store' });
  if (!res.ok) throw new Error(`Failed to load ${sheet} CSV (${res.status})`);
  const text = await res.text();
  const trimmed = text.trim();
  if (!trimmed || trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<html')) {
    throw new Error(
      `Sheet "${sheet}" returned HTML instead of CSV. Publish the spreadsheet to the web and set gids in config.js.`,
    );
  }
  return parseCsv(text);
}

async function loadAllSheets(): Promise<SheetTables> {
  const entries = await Promise.all(
    SHEET_NAMES.map(async (name) => [name, await fetchSheetRows(name)] as const),
  );
  return Object.fromEntries(entries) as SheetTables;
}

/** Load (and cache) all published sheet tables in parallel. */
export async function getSheetTables(): Promise<SheetTables> {
  if (!hasCsvReadConfig()) {
    throw new Error('Sheet CSV not configured. Set __BGC_SHEETS_PUBLISH_ID__ in public/config.js');
  }
  const now = Date.now();
  if (bundlePromise && now - bundleAt < BUNDLE_TTL_MS) return bundlePromise;
  bundleAt = now;
  bundlePromise = loadAllSheets().catch((err) => {
    bundlePromise = null;
    throw err;
  });
  return bundlePromise;
}

export function prefetchSheetTables() {
  if (!hasCsvReadConfig()) return;
  void getSheetTables().catch(() => undefined);
}

export function toBool(v: unknown): boolean {
  return v === true || v === 'TRUE' || v === 'true' || v === 1 || v === '1';
}

export function num(v: unknown): number {
  const n = Number(v);
  return Number.isNaN(n) ? 0 : n;
}

export function defaultAvatar(): string {
  return AVATAR_COLORS[0];
}
