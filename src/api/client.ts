import type {
  ApiResponse,
  ClubSettings,
  DashboardData,
  Difficulty,
  Game,
  GameResult,
  Meetup,
  Player,
  RecordResultPayload,
  RedeemXpPayload,
  Season,
  XpRedemption,
} from '../types';
import { mockApi } from './mockData';
import { cacheGet, cacheGetStale, cacheInvalidateAll, cacheSet, makeCacheKey } from './cache';
import { hasCsvReadConfig, invalidateSheetTables, prefetchSheetTables } from './sheetTables';
import { sheetApi } from './sheetReads';

const TOKEN_KEY = 'bgc_admin_token';
const inFlight = new Map<string, Promise<unknown>>();

/** Read at call-time so `public/config.js` can finish loading first. */
function getApiUrl(): string | undefined {
  const fromWindow =
    typeof window !== 'undefined' ? window.__BGC_APPS_SCRIPT_URL__?.trim() : undefined;
  const fromEnv = (import.meta.env.VITE_APPS_SCRIPT_URL as string | undefined)?.trim();
  return fromWindow || fromEnv || undefined;
}

function useMock(): boolean {
  if (import.meta.env.VITE_USE_MOCK === 'true') return true;
  if (typeof window !== 'undefined' && window.__BGC_USE_MOCK__ === true) return true;
  return !getApiUrl() && !hasCsvReadConfig();
}

function useCsvReads(): boolean {
  return !useMock() && hasCsvReadConfig();
}

export function getAdminToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setAdminToken(token: string | null) {
  if (token) sessionStorage.setItem(TOKEN_KEY, token);
  else sessionStorage.removeItem(TOKEN_KEY);
}

function invalidateReads() {
  invalidateSheetTables();
  cacheInvalidateAll();
}

async function callScript<T>(action: string, payload: Record<string, unknown> = {}, auth = false): Promise<T> {
  const API_URL = getApiUrl();
  if (!API_URL) throw new Error('Apps Script URL not configured. Set it in public/config.js');

  const body: Record<string, unknown> = { action, ...payload };
  if (auth) {
    const token = getAdminToken();
    if (!token) throw new Error('Admin authentication required');
    body.token = token;
  }

  // text/plain avoids CORS preflight against Apps Script
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body),
    redirect: 'follow',
  });

  if (!res.ok) throw new Error(`API error (${res.status})`);
  const json = (await res.json()) as ApiResponse<T>;
  if (!json.ok) throw new Error(json.error || 'Request failed');
  invalidateReads();
  return json.data as T;
}

async function fetchScriptFresh<T>(action: string, params: Record<string, string> = {}): Promise<T> {
  const API_URL = getApiUrl();
  if (!API_URL) throw new Error('Apps Script URL not configured. Set it in public/config.js');
  const url = new URL(API_URL);
  url.searchParams.set('action', action);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

  const res = await fetch(url.toString(), { method: 'GET', redirect: 'follow' });
  if (!res.ok) throw new Error(`API error (${res.status})`);
  const json = (await res.json()) as ApiResponse<T>;
  if (!json.ok) throw new Error(json.error || 'Request failed');
  return json.data as T;
}

type ReadLoader<T> = () => Promise<T>;

async function getCachedRead<T>(
  action: string,
  params: Record<string, string>,
  loader: ReadLoader<T>,
): Promise<T> {
  const key = makeCacheKey(action, params);
  const hit = cacheGet<T>(key);
  if (hit !== undefined) return hit;

  const existing = inFlight.get(key) as Promise<T> | undefined;
  if (existing) return existing;

  const request = loader()
    .then((data) => {
      cacheSet(key, data);
      return data;
    })
    .finally(() => {
      inFlight.delete(key);
    });

  inFlight.set(key, request);
  return request;
}

async function getRead<T>(
  action: string,
  params: Record<string, string> = {},
  csvLoader?: ReadLoader<T>,
): Promise<T> {
  if (useCsvReads() && csvLoader) {
    return getCachedRead(action, params, csvLoader);
  }
  return getCachedRead(action, params, () => fetchScriptFresh<T>(action, params));
}

/** Prefetch reads into cache (nav hover / idle). */
export function prefetchScript(action: string, params: Record<string, string> = {}) {
  if (useMock()) return;
  if (useCsvReads()) {
    prefetchSheetTables();
    // Warm the computed view for the hovered route
    void apiReadWarm(action, params);
    return;
  }
  const key = makeCacheKey(action, params);
  if (cacheGet(key) !== undefined) return;
  void getRead(action, params).catch(() => undefined);
}

function apiReadWarm(action: string, params: Record<string, string>) {
  switch (action) {
    case 'dashboard':
      return api.getDashboard();
    case 'players':
      return api.getPlayers();
    case 'games':
      return api.getGames();
    case 'leaderboard':
      return api.getLeaderboard(params.seasonId);
    case 'rewards':
      return api.getRewards();
    case 'settings':
      return api.getSettings();
    case 'meetups':
      return api.getMeetups();
    default:
      return Promise.resolve();
  }
}

export function peekCachedScript<T>(action: string, params: Record<string, string> = {}) {
  return cacheGetStale<T>(makeCacheKey(action, params));
}

export const api = {
  get isMock() {
    return useMock();
  },

  async getDashboard(): Promise<DashboardData> {
    if (useMock()) return mockApi.getDashboard();
    return getRead('dashboard', {}, () => sheetApi.getDashboard());
  },

  async getPlayers(): Promise<Player[]> {
    if (useMock()) return mockApi.getPlayers();
    return getRead('players', {}, () => sheetApi.getPlayers());
  },

  async getPlayer(id: string) {
    if (useMock()) return mockApi.getPlayer(id);
    return getRead('player', { id }, () => sheetApi.getPlayer(id));
  },

  async getGames(): Promise<Game[]> {
    if (useMock()) return mockApi.getGames();
    return getRead('games', {}, () => sheetApi.getGames());
  },

  async getMeetups(): Promise<Meetup[]> {
    if (useMock()) return mockApi.getMeetups();
    return getRead('meetups', {}, () => sheetApi.getMeetups());
  },

  async getMeetup(id: string) {
    if (useMock()) return mockApi.getMeetup(id);
    return getRead('meetup', { id }, () => sheetApi.getMeetup(id));
  },

  async getLeaderboard(seasonId?: string) {
    if (useMock()) return mockApi.getLeaderboard(seasonId);
    return getRead(
      'leaderboard',
      seasonId ? { seasonId } : {},
      () => sheetApi.getLeaderboard(seasonId),
    );
  },

  async getRewards() {
    if (useMock()) return mockApi.getRewards();
    return getRead('rewards', {}, () => sheetApi.getRewards());
  },

  async getSettings() {
    if (useMock()) return mockApi.getSettings();
    return getRead('settings', {}, () => sheetApi.getSettings());
  },

  async login(password: string) {
    if (useMock()) {
      const result = await mockApi.login(password);
      setAdminToken(result.token);
      return result;
    }
    const result = await callScript<{ token: string; clubName: string }>('login', { password });
    setAdminToken(result.token);
    return result;
  },

  logout() {
    setAdminToken(null);
    invalidateReads();
  },

  async addPlayer(name: string, email?: string) {
    if (useMock()) return mockApi.addPlayer(name, email);
    return callScript<Player>('addPlayer', { name, email }, true);
  },

  async addGame(
    name: string,
    difficulty: Difficulty,
    minPlayers?: number,
    maxPlayers?: number,
    description?: string,
  ) {
    if (useMock()) return mockApi.addGame(name, difficulty, minPlayers, maxPlayers, description);
    return callScript<Game>('addGame', { name, difficulty, minPlayers, maxPlayers, description }, true);
  },

  async addMeetup(date: string, location: string, notes?: string, seasonId?: string) {
    if (useMock()) return mockApi.addMeetup(date, location, notes, seasonId);
    return callScript<Meetup>('addMeetup', { date, location, notes, seasonId }, true);
  },

  async recordResult(payload: RecordResultPayload) {
    if (useMock()) return mockApi.recordResult(payload);
    return callScript<GameResult>('recordResult', { ...payload }, true);
  },

  async redeemXp(payload: RedeemXpPayload) {
    if (useMock()) return mockApi.redeemXp(payload);
    return callScript<XpRedemption>('redeemXp', { ...payload }, true);
  },

  async updateSettings(partial: Partial<ClubSettings>) {
    if (useMock()) return mockApi.updateSettings(partial);
    return callScript<ClubSettings>('updateSettings', { settings: partial }, true);
  },

  async addSeason(name: string, startDate: string, endDate: string, makeActive = false) {
    if (useMock()) return mockApi.addSeason(name, startDate, endDate, makeActive);
    return callScript<Season>('addSeason', { name, startDate, endDate, makeActive }, true);
  },
};
