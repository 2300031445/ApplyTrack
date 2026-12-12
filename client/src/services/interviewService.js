import { api } from './api.js';
const path = '/interviews';

export const interviewService = {
  list: (params, signal) => api.get(path, { params, signal }),
  get: (id, signal) => api.get(`${path}/${id}`, { signal }),
  save: (id, data) => id ? api.put(`${path}/${id}`, data) : api.post(path, data),
  complete: id => api.patch(`${path}/${id}/complete`),
  remove: id => api.delete(`${path}/${id}`)
};
