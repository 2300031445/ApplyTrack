import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  timeout: 15000,
  headers: { 'X-ApplyTrack-Request': '1' }
});

api.interceptors.response.use(response => response.data.data, error => {
  const path = error.config?.url;
  if (error.response?.status === 401 && !['/auth/me', '/auth/login', '/auth/register'].includes(path)) {
    window.dispatchEvent(new Event('applytrack:expired'));
  }
  return Promise.reject(error);
});

export function errorMessage(error) {
  return error.response?.data?.message || 'Could not reach ApplyTrack. Check your connection and try again.';
}

export function fieldErrors(error) {
  return Object.fromEntries((error.response?.data?.errors || [])
    .filter(item => item.field).map(item => [item.field, item.message]));
}
