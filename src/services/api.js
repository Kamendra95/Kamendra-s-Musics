import axios from 'axios';

export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

const api = axios.create({
  baseURL: API_URL ? `${API_URL}/api` : '/api',
  timeout: 120000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kamendra_admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const onAdminRoute = window.location.pathname.startsWith('/admin');
      if (onAdminRoute && localStorage.getItem('kamendra_admin_token')) {
        localStorage.removeItem('kamendra_admin_token');
        if (window.location.pathname !== '/admin/login') {
          window.location.href = '/admin/login';
        }
      }
    }
    return Promise.reject(err);
  }
);

export const getErrorMessage = (err) => {
  const msg = err?.response?.data?.message;
  if (msg) return msg;
  if (err?.code === 'ERR_NETWORK') return 'Cannot reach the server. Is the backend running?';
  return err?.message || 'Something went wrong.';
};

export default api;