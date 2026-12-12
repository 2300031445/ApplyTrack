import { api } from './api.js';
export const authService = {
  me: () => api.get('/auth/me'),
  login: data => api.post('/auth/login', data),
  register: data => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout')
};
