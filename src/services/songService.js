import api from './api';

// ---- Auth ----
export const loginAdmin = (username, password) =>
  api.post('/auth/login', { username, password }).then((r) => r.data);

// ---- Songs ----
export const fetchSongs = (params = {}) =>
  api.get('/songs', { params }).then((r) => r.data);

export const fetchSong = (id) => api.get(`/songs/${id}`).then((r) => r.data.song);

export const createSong = (data) => api.post('/songs', data).then((r) => r.data);

export const updateSong = (id, data) => api.put(`/songs/${id}`, data).then((r) => r.data);

export const deleteSong = (id) => api.delete(`/songs/${id}`).then((r) => r.data);

export const recordPlay = (id) =>
  api.post(`/songs/${id}/play`).catch(() => null);

export const bulkCreateSongs = (songs) =>
  api.post('/songs/bulk', { songs }).then((r) => r.data);

// ---- Artists ----
export const fetchArtists = () => api.get('/artists').then((r) => r.data.artists);
export const createArtist = (data) => api.post('/artists', data).then((r) => r.data);
export const updateArtist = (id, data) => api.put(`/artists/${id}`, data).then((r) => r.data);
export const deleteArtist = (id) => api.delete(`/artists/${id}`).then((r) => r.data);

// ---- Categories ----
export const fetchCategories = () => api.get('/categories').then((r) => r.data.categories);
export const createCategory = (data) => api.post('/categories', data).then((r) => r.data);
export const updateCategory = (id, data) => api.put(`/categories/${id}`, data).then((r) => r.data);
export const deleteCategory = (id) => api.delete(`/categories/${id}`).then((r) => r.data);

// ---- Favorites ----
export const toggleFavoriteApi = (songId, add) =>
  api.post('/favorites', { songId, add }).catch(() => null);
export const fetchFavoritesStats = () => api.get('/favorites/stats').then((r) => r.data);

// ---- Analytics ----
export const fetchAnalytics = () => api.get('/analytics/stats').then((r) => r.data);

// ---- Settings ----
export const fetchSettings = () => api.get('/settings').then((r) => r.data.settings);
export const saveSettings = (data) => api.put('/settings', data).then((r) => r.data);

// ---- Uploads ----
export function uploadCover(file, onProgress) {
  const form = new FormData();
  form.append('cover', file);
  return api
    .post('/uploads/cover', form, {
      onUploadProgress: (e) => onProgress?.(Math.round((e.loaded / e.total) * 100)),
    })
    .then((r) => r.data);
}

export function uploadAudio(file, onProgress) {
  const form = new FormData();
  form.append('audio', file);
  return api
    .post('/uploads/audio', form, {
      onUploadProgress: (e) => onProgress?.(Math.round((e.loaded / e.total) * 100)),
    })
    .then((r) => r.data);
}

export function uploadMultipleAudio(files, onProgress) {
  const form = new FormData();
  files.forEach((f) => form.append('audios', f));
  return api
    .post('/uploads/audios', form, {
      onUploadProgress: (e) => onProgress?.(Math.round((e.loaded / e.total) * 100)),
    })
    .then((r) => r.data);
}