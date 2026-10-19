import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "" : "http://localhost:8000");
const API_BASE_URL = BASE_URL ? (BASE_URL.endsWith('/api/v1') ? BASE_URL : `${BASE_URL.replace(/\/+$/, '')}/api/v1`) : '/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Helper to construct request options including Clerk JWT Authorization header.
 * @param {Function} getToken - Clerk's getToken function from useAuth()
 * @returns {Promise<Object>} config object containing headers
 */
export const getAuthHeaders = async (getToken) => {
  // 1. Prioritize local JWT token (e.g. from dev-login or email auth) for instant resolution
  const localToken = localStorage.getItem('token');
  if (localToken) {
    return {
      headers: {
        Authorization: `Bearer ${localToken}`,
      },
    };
  }

  // 2. Fall back to Clerk with a 1.5s timeout so requests never hang on localhost
  try {
    if (typeof getToken === 'function') {
      const token = await Promise.race([
        getToken(),
        new Promise((resolve) => setTimeout(() => resolve(null), 1500))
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
    console.warn('Error retrieving Clerk auth token:', err);
  }

  // 3. Fallback for local development if unauthenticated
  try {
    const isLocalhost = typeof window !== 'undefined' && 
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    if (import.meta.env.DEV || isLocalhost) {
      const devRes = await axios.post(`${API_BASE_URL}/auth/dev-login`);
      if (devRes?.data?.access_token) {
        localStorage.setItem('token', devRes.data.access_token);
        return {
          headers: {
            Authorization: `Bearer ${devRes.data.access_token}`,
          },
        };
      }
    }
  } catch (devErr) {
    console.debug('Dev login auto-fallback unavailable:', devErr);
  }

  return {};
};

// Request interceptor: Fallback to localStorage token if Authorization header isn't explicitly set
api.interceptors.request.use(
  async (config) => {
    if (!config.headers.Authorization) {
      let token = localStorage.getItem('token');
      if (!token) {
        const isLocalhost = typeof window !== 'undefined' && 
          (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
        if (import.meta.env.DEV || isLocalhost) {
          try {
            const devRes = await axios.post(`${API_BASE_URL}/auth/dev-login`);
            if (devRes?.data?.access_token) {
              token = devRes.data.access_token;
              localStorage.setItem('token', token);
            }
          } catch (_) {}
        }
      }
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: Handle global 401 Unauthorized errors without forcing redirect
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
    }
    return Promise.reject(error);
  }
);

export default api;
