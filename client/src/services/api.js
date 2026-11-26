import axios from 'axios';

export const TOKEN_KEY = 'vms_token';
export const USER_KEY = 'vms_user';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthAttempt = /\/auth\/(login|forgot-password|reset-password)/.test(url);
    if (status === 401 && !isAuthAttempt) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.dispatchEvent(new Event('vms:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error) {
  const payload = error.response?.data?.error;
  if (payload?.details?.length) {
    const first = payload.details[0];
    const detail = typeof first === 'string' ? first : first.message;
    if (detail) return detail;
  }
  if (payload?.message) return payload.message;
  if (error.code === 'ERR_NETWORK') return 'Cannot reach the server. Make sure the API is running.';
  return error.message || 'Something went wrong. Please try again.';
}

export default api;
