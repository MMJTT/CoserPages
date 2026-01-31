import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Series API
export const seriesApi = {
  getAll: () => api.get('/series'),
  getById: (id: number) => api.get(`/series/${id}`),
  create: (data: FormData) => api.post('/series', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id: number, data: FormData) => api.put(`/series/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id: number) => api.delete(`/series/${id}`),
};

// Characters API
export const charactersApi = {
  getAll: () => api.get('/characters'),
  getBySeries: (seriesId: number) => api.get(`/series/${seriesId}/characters`),
  getById: (id: number) => api.get(`/characters/${id}`),
  create: (data: FormData) => api.post('/characters', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id: number, data: FormData) => api.put(`/characters/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id: number) => api.delete(`/characters/${id}`),
};

// Photos API
export const photosApi = {
  getAll: () => api.get('/photos'),
  getByCharacter: (characterId: number) => api.get(`/characters/${characterId}/photos`),
  getById: (id: number) => api.get(`/photos/${id}`),
  create: (data: FormData) => api.post('/photos', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id: number, data: any) => api.put(`/photos/${id}`, data),
  delete: (id: number) => api.delete(`/photos/${id}`),
  batchUpload: (data: FormData) => api.post('/photos/batch', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

export default api;
