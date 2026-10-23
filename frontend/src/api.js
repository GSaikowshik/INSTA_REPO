import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "" : "http://localhost:8000");
const API_BASE_URL = BASE_URL ? (BASE_URL.endsWith('/api/v1') ? BASE_URL : `${BASE_URL.replace(/\/+$/, '')}/api/v1`) : '/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/* -------------------------------------------------------------
 * IN-MEMORY FAST SWR DATA CACHE & REQUEST DEDUPLICATION LAYER
 * Minimizes route transition latency and prevents redundant HTTP fetches
 * ------------------------------------------------------------- */
const memoryCache = new Map();
const inFlightRequests = new Map();
const DEFAULT_CACHE_TTL = 45000; // 45 seconds

// Endpoints eligible for automatic SWR caching
const CACHEABLE_PATTERNS = [
  /^\/profile(\?.*)?$/,
  /^\/auth\/me(\?.*)?$/,
  /^\/resumes(\/.*)?$/,
  /^\/portfolios(\/.*)?$/,
];

const isCacheableUrl = (url) => {
  if (!url) return false;
  return CACHEABLE_PATTERNS.some((pattern) => pattern.test(url));
};

const getCacheKey = (url) => {
  if (!url) return '';
  // Strip ephemeral timestamp cache-busters (?t=123) for internal cache matching
  return url.replace(/([?&])t=\d+&?/, '$1').replace(/[?&]$/, '');
};

/**
 * Invalidate matching keys in memory cache (e.g. after save, edit, or delete)
 * @param {string|RegExp} pattern 
 */
export const invalidateApiCache = (pattern) => {
  if (!pattern) {
    memoryCache.clear();
    return;
  }
  for (const key of memoryCache.keys()) {
    if (typeof pattern === 'string' && key.includes(pattern)) {
      memoryCache.delete(key);
    } else if (pattern instanceof RegExp && pattern.test(key)) {
      memoryCache.delete(key);
    }
  }
};

export const clearApiCache = () => {
  memoryCache.clear();
  inFlightRequests.clear();
};

/**
 * Helper to construct request options including Clerk JWT Authorization header.
 * @param {Function} getToken - Clerk's getToken function from useAuth()
 * @returns {Promise<Object>} config object containing headers
 */
export const getAuthHeaders = async (getToken) => {
  // 1. Retrieve Clerk JWT token via useAuth's getToken
  try {
    if (typeof getToken === 'function') {
      const token = await Promise.race([
        getToken(),
        new Promise((resolve) => setTimeout(() => resolve(null), 1800))
      ]);
      if (token) {
        return {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };
      }
    }
  } catch (err) {
    console.debug('Clerk token retrieval:', err);
  }

  // 2. Fallback to active Clerk session on window
  try {
    if (typeof window !== 'undefined' && window.Clerk?.session) {
      const clerkToken = await window.Clerk.session.getToken();
      if (clerkToken) {
        return {
          headers: {
            Authorization: `Bearer ${clerkToken}`,
          },
        };
      }
    }
  } catch (_) {}

  return { headers: {} };
};

// Request interceptor: Strictly attach active Clerk session token
api.interceptors.request.use(
  async (config) => {
    if (!config.headers.Authorization) {
      try {
        if (typeof window !== 'undefined' && window.Clerk?.session) {
          const clerkToken = await window.Clerk.session.getToken();
          if (clerkToken) {
            config.headers.Authorization = `Bearer ${clerkToken}`;
          }
        }
      } catch (_) {}
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: Handle global 401 Unauthorized errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      clearApiCache();
    }
    return Promise.reject(error);
  }
);

/* -------------------------------------------------------------
 * TRANSPARENT CACHE-AWARE METHOD PROXIES
 * ------------------------------------------------------------- */
const rawGet = api.get.bind(api);
const rawPost = api.post.bind(api);
const rawPut = api.put.bind(api);
const rawDelete = api.delete.bind(api);

api.get = async function cachedGet(url, config = {}) {
  const cacheKey = getCacheKey(url);
  const cacheable = isCacheableUrl(url) && !config?.bypassCache;

  // 1. Check in-memory fresh cache
  if (cacheable) {
    const cached = memoryCache.get(cacheKey);
    const now = Date.now();
    if (cached && cached.expiresAt > now) {
      // Clone response to avoid downstream mutations
      return { ...cached.response, fromCache: true };
    }

    // 2. Request deduplication: check if identical request is in flight
    if (inFlightRequests.has(cacheKey)) {
      return inFlightRequests.get(cacheKey);
    }
  }

  // 3. Perform network request
  const requestPromise = (async () => {
    try {
      const response = await rawGet(url, config);
      if (cacheable && response?.status >= 200 && response?.status < 300) {
        memoryCache.set(cacheKey, {
          response: {
            data: response.data,
            status: response.status,
            statusText: response.statusText,
            headers: response.headers,
            config: response.config,
          },
          expiresAt: Date.now() + (config.cacheTtl || DEFAULT_CACHE_TTL),
        });
      }
      return response;
    } finally {
      inFlightRequests.delete(cacheKey);
    }
  })();

  if (cacheable) {
    inFlightRequests.set(cacheKey, requestPromise);
  }

  return requestPromise;
};

// Automatic Cache Invalidation on Mutations
api.post = async function(url, data, config) {
  const res = await rawPost(url, data, config);
  if (url.includes('/profile') || url.includes('/sync-clerk') || url.includes('/parse-resume')) {
    invalidateApiCache('/profile');
    invalidateApiCache('/auth/me');
  }
  if (url.includes('/resumes')) {
    invalidateApiCache('/resumes');
    invalidateApiCache('/profile');
  }
  if (url.includes('/portfolios')) {
    invalidateApiCache('/portfolios');
  }
  return res;
};

api.put = async function(url, data, config) {
  const res = await rawPut(url, data, config);
  if (url.includes('/profile')) {
    invalidateApiCache('/profile');
    invalidateApiCache('/auth/me');
  }
  if (url.includes('/resumes')) {
    invalidateApiCache('/resumes');
  }
  if (url.includes('/portfolios')) {
    invalidateApiCache('/portfolios');
  }
  return res;
};

api.delete = async function(url, config) {
  const res = await rawDelete(url, config);
  if (url.includes('/resumes')) {
    invalidateApiCache('/resumes');
  }
  if (url.includes('/portfolios')) {
    invalidateApiCache('/portfolios');
  }
  if (url.includes('/profile')) {
    invalidateApiCache('/profile');
  }
  return res;
};

export default api;
