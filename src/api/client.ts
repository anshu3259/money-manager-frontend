import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const TOKEN_KEY = 'mm_token';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  remove: () => localStorage.removeItem(TOKEN_KEY),
};

export const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenStorage.get();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthEndpoint = error.config?.url?.includes('/api/auth/');
    if (error.response?.status === 401 && !isAuthEndpoint) {
      tokenStorage.remove();
      const redirect = encodeURIComponent(window.location.pathname + window.location.search);
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = `/login?redirect=${redirect}`;
      }
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(err: unknown, fallback = 'Something went wrong'): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    if (typeof data === 'string' && data.trim()) return data;
    if (data?.message && typeof data.message === 'string') return data.message;
    if (data?.error && typeof data.error === 'string') return data.error;
    if (Array.isArray(data?.errors) && data.errors.length > 0) {
      const messages = (data.errors as Array<string | { defaultMessage?: string; message?: string }>)
        .map((e) => (typeof e === 'string' ? e : e?.defaultMessage || e?.message))
        .filter(Boolean);
      if (messages.length > 0) return messages.join(', ');
    }
    if (data?.errors && typeof data.errors === 'object') {
      const messages = Object.values(data.errors).flat().join(', ');
      if (messages) return messages;
    }
    if (err.response?.status === 401) {
      return 'Invalid email or password. Please check your credentials.';
    }
    if (err.response?.status === 409) {
      return 'An account with this email already exists.';
    }
    if (err.code === 'ERR_NETWORK') {
      return `Cannot connect to server at ${BASE_URL}. Please check if the backend is running.`;
    }
    return err.message || fallback;
  }
  return (err as Error)?.message || fallback;
}

