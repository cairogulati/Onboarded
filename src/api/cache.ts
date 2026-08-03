/** In-memory + sessionStorage cache for Apps Script GET reads. */

const MEMORY = new Map<string, { at: number; data: unknown }>();
const STORAGE_PREFIX = 'bgc_cache:';
const DEFAULT_TTL_MS = 90_000; // 90s — reuse sheet-derived reads across page switches

function storageKey(key: string) {
  return STORAGE_PREFIX + key;
}

export function makeCacheKey(action: string, params: Record<string, string> = {}) {
  const entries = Object.entries(params).sort(([a], [b]) => a.localeCompare(b));
  return `${action}?${entries.map(([k, v]) => `${k}=${v}`).join('&')}`;
}

export function cacheGet<T>(key: string, ttlMs = DEFAULT_TTL_MS): T | undefined {
  const now = Date.now();
  const mem = MEMORY.get(key);
  if (mem && now - mem.at < ttlMs) return mem.data as T;

  try {
    const raw = sessionStorage.getItem(storageKey(key));
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as { at: number; data: unknown };
    if (now - parsed.at < ttlMs) {
      MEMORY.set(key, parsed);
      return parsed.data as T;
    }
  } catch {
    /* ignore quota / private mode */
  }
  return undefined;
}

/** Stale value past TTL — useful to paint UI immediately while revalidating. */
export function cacheGetStale<T>(key: string): T | undefined {
  const mem = MEMORY.get(key);
  if (mem) return mem.data as T;
  try {
    const raw = sessionStorage.getItem(storageKey(key));
    if (!raw) return undefined;
    return (JSON.parse(raw) as { data: unknown }).data as T;
  } catch {
    return undefined;
  }
}

export function cacheSet(key: string, data: unknown) {
  const entry = { at: Date.now(), data };
  MEMORY.set(key, entry);
  try {
    sessionStorage.setItem(storageKey(key), JSON.stringify(entry));
  } catch {
    /* ignore */
  }
}

export function cacheInvalidateAll() {
  MEMORY.clear();
  try {
    const keys: string[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (k?.startsWith(STORAGE_PREFIX)) keys.push(k);
    }
    keys.forEach((k) => sessionStorage.removeItem(k));
  } catch {
    /* ignore */
  }
}
