import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'campus_care_token';

function isLocalhostHost() {
  if (typeof window === 'undefined') return true;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1';
}

function isLocalBackendUrl(url) {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(
    String(url || '').trim()
  );
}

function normalizeApiUrl(rawUrl) {
  const cleaned = String(rawUrl || '')
    .trim()
    .replace(/\/+$/, '');
  if (!cleaned) return '';
  return /\/api$/i.test(cleaned) ? cleaned : `${cleaned}/api`;
}

function resolveApiBaseUrl() {
  const configured = normalizeApiUrl(import.meta.env.VITE_API_URL);
  if (configured && (!isLocalBackendUrl(configured) || isLocalhostHost())) {
    return configured;
  }
  if (!isLocalhostHost()) {
    return '/api';
  }
  return 'http://localhost:5000/api';
}

export const API_BASE_URL = resolveApiBaseUrl();

export function resolveAssetUrl(fileUrl) {
  if (!fileUrl) return '';
  if (/^https?:\/\//i.test(fileUrl)) return fileUrl;
  const normalized = fileUrl.startsWith('/') ? fileUrl : `/${fileUrl}`;
  const configured = normalizeApiUrl(import.meta.env.VITE_API_URL);
  if (configured && (!isLocalBackendUrl(configured) || isLocalhostHost())) {
    return `${configured.replace(/\/api$/i, '')}${normalized}`;
  }
  if (!isLocalhostHost()) {
    return normalized;
  }
  return `http://localhost:5000${normalized}`;
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthAttempt =
      url.includes('/auth/login') || url.includes('/auth/register');

    if (status === 401 && !isAuthAttempt) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent('campus-care:unauthorized'));
    }

    return Promise.reject(error);
  }
);

export function getApiErrorMessage(err, fallback = 'Something went wrong') {
  if (err?.response?.data?.error) {
    return err.response.data.error;
  }
  if (err?.code === 'ERR_NETWORK' || !err?.response) {
    return `Unable to reach the Campus Care backend (${API_BASE_URL}). Please ensure the backend server is running.`;
  }
  return err?.message || fallback;
}

export default apiClient;
