import { api } from './api.js';
const path = '/applications';

export const applicationService = {
  list: (params, signal) => api.get(path, { params, signal }),
  get: (id, signal) => api.get(`${path}/${id}`, { signal }),
  save: (id, data) => id ? api.put(`${path}/${id}`, data) : api.post(path, data),
  status: (id, status) => api.patch(`${path}/${id}/status`, { status }),
  remove: id => api.delete(`${path}/${id}`)
};
