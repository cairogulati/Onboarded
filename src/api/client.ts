import type {
  ApiResponse,
  ClubSettings,
  DashboardData,
  Difficulty,
  Game,
  GameResult,
  LeaderboardEntry,
  Meetup,
  Player,
  RecordResultPayload,
  RedeemXpPayload,
  Season,
  Achievement,
  Title,
  XpRedemption,
} from '../types';
import { mockApi } from './mockData';
import { cacheGet, cacheGetStale, cacheInvalidateAll, cacheSet, makeCacheKey } from './cache';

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
  return !getApiUrl();
}

export function getAdminToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setAdminToken(token: string | null) {
  if (token) sessionStorage.setItem(TOKEN_KEY, token);
  else sessionStorage.removeItem(TOKEN_KEY);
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
  cacheInvalidateAll();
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

async function getScript<T>(action: string, params: Record<string, string> = {}): Promise<T> {
  const key = makeCacheKey(action, params);
  const hit = cacheGet<T>(key);
  if (hit !== undefined) return hit;

  const existing = inFlight.get(key) as Promise<T> | undefined;
  if (existing) return existing;

  const request = fetchScriptFresh<T>(action, params)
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

/** Prefetch a read into cache (nav hover / idle). */
export function prefetchScript(action: string, params: Record<string, string> = {}) {
  if (useMock()) return;
  const key = makeCacheKey(action, params);
  if (cacheGet(key) !== undefined) return;
  void getScript(action, params).catch(() => undefined);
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
    return getScript<DashboardData>('dashboard');
  },

  async getPlayers(): Promise<Player[]> {
    if (useMock()) return mockApi.getPlayers();
    return getScript<Player[]>('players');
  },

  async getPlayer(id: string) {
    if (useMock()) return mockApi.getPlayer(id);
    return getScript<{
      player: Player;
      results: GameResult[];
      redemptions: XpRedemption[];
      activity: import('../types').ActivityItem[];
    }>('player', { id });
  },

  async getGames(): Promise<Game[]> {
    if (useMock()) return mockApi.getGames();
    return getScript<Game[]>('games');
  },

  async getMeetups(): Promise<Meetup[]> {
    if (useMock()) return mockApi.getMeetups();
    return getScript<Meetup[]>('meetups');
  },

  async getMeetup(id: string) {
    if (useMock()) return mockApi.getMeetup(id);
    return getScript<{ meetup: Meetup; results: GameResult[] }>('meetup', { id });
  },

  async getLeaderboard(seasonId?: string) {
    if (useMock()) return mockApi.getLeaderboard(seasonId);
    return getScript<{
      season: Season | null;
      seasons: Season[];
      entries: LeaderboardEntry[];
    }>('leaderboard', seasonId ? { seasonId } : {});
  },

  async getRewards() {
    if (useMock()) return mockApi.getRewards();
    return getScript<{
      titles: Title[];
      achievements: Achievement[];
      redemptions: XpRedemption[];
      settings: ClubSettings;
      players: Pick<Player, 'id' | 'name' | 'avatarColor' | 'spendableXp' | 'lifetimeXp' | 'titles' | 'achievements'>[];
    }>('rewards');
  },

  async getSettings() {
    if (useMock()) return mockApi.getSettings();
    return getScript<{
      settings: ClubSettings;
      seasons: Season[];
      titles: Title[];
      achievements: Achievement[];
    }>('settings');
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
    cacheInvalidateAll();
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
