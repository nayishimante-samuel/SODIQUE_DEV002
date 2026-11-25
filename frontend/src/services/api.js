import axios from 'axios';

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  timeout: 30000
});

const raw = axios.create({ baseURL: API_BASE, withCredentials: true, timeout: 15000 });

let csrfToken = null;
let csrfRequest = null;

async function ensureCsrf(force = false) {
  if (csrfToken && !force) return csrfToken;
  if (!csrfRequest) {
    csrfRequest = raw.get('/auth/csrf')
      .then((response) => {
        csrfToken = response.data.csrfToken;
        return csrfToken;
      })
      .finally(() => {
        csrfRequest = null;
      });
  }
  return csrfRequest;
}

api.interceptors.request.use(async (config) => {
  const method = String(config.method || 'get').toLowerCase();
  const isMutation = ['post', 'put', 'patch', 'delete'].includes(method);
  const skipCsrf = config.skipCsrf || config.url?.includes('/auth/login') || config.url?.includes('/auth/csrf');

  if (isMutation && !skipCsrf) {
    try {
      const token = await ensureCsrf();
      config.headers = config.headers || {};
      config.headers['X-CSRF-Token'] = token;
    } catch {
      // The request will receive the normal server error. Do not block public forms.
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !String(error.config?.url || '').includes('/auth/login')) {
      window.dispatchEvent(new CustomEvent('seh:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export function apiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.code === 'ECONNABORTED') return 'The request took too long. Please try again.';
  if (!error?.response) return 'Cannot reach the server. Check your internet connection and try again.';
  return fallback;
}

export function resetCsrf() {
  csrfToken = null;
}

export { API_BASE };
export default api;
