/**
 * workspaceCache.js - High-speed in-memory client cache with session storage fallback.
 * Eliminates redundant network round-trips when switching between dashboard sections,
 * reducing section transition latency to 0ms (instantaneous).
 */

const memoryCache = new Map();
const DEFAULT_TTL_MS = 90 * 1000; // 90 seconds fresh TTL

export const getCachedItem = (key) => {
  if (!key) return null;

  // 1. Check in-memory Map for fastest access (0ms)
  const entry = memoryCache.get(key);
  if (entry) {
    const isExpired = Date.now() - entry.timestamp > (entry.ttl || DEFAULT_TTL_MS);
    if (!isExpired) {
      return entry.data;
    }
  }

  // 2. Check sessionStorage fallback
  try {
    if (typeof window !== 'undefined') {
      const stored = sessionStorage.getItem(`instarepo_cache_${key}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.data && Date.now() - parsed.timestamp < DEFAULT_TTL_MS) {
          // Rehydrate in-memory cache
          memoryCache.set(key, parsed);
          return parsed.data;
        }
      }
    }
  } catch (_) {}

  return null;
};

export const setCachedItem = (key, data, ttlMs = DEFAULT_TTL_MS) => {
  if (!key || data === undefined) return;

  const entry = {
    data,
    timestamp: Date.now(),
    ttl: ttlMs,
  };

  memoryCache.set(key, entry);

  try {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(`instarepo_cache_${key}`, JSON.stringify(entry));
    }
  } catch (_) {}
};

export const invalidateCache = (keyPattern) => {
  if (!keyPattern) {
    memoryCache.clear();
    try {
      if (typeof window !== 'undefined') {
        Object.keys(sessionStorage).forEach((k) => {
          if (k.startsWith('instarepo_cache_')) {
            sessionStorage.removeItem(k);
          }
        });
      }
    } catch (_) {}
    return;
  }

  // Invalidate matching keys
  for (const k of memoryCache.keys()) {
    if (k.includes(keyPattern)) {
      memoryCache.delete(k);
      try {
        if (typeof window !== 'undefined') {
          sessionStorage.removeItem(`instarepo_cache_${k}`);
        }
      } catch (_) {}
    }
  }
};

export const clearCachedItem = (key) => invalidateCache(key);

