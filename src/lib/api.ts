import axios, { AxiosError, type AxiosInstance, type AxiosResponse } from 'axios';

// API base URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // You can add auth tokens here if needed
    // config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError) => {
    // Handle network errors
    if (!error.response) {
      console.error('Network Error:', error.message);
      return Promise.reject(new Error('Network error. Please check your connection.'));
    }

    // Handle specific status codes
    switch (error.response.status) {
      case 401:
        // Unauthorized - redirect to login or refresh token
        console.error('Unauthorized access');
        break;
      case 404:
        console.error('Resource not found');
        break;
      case 500:
        console.error('Server error');
        break;
      default:
        console.error('API Error:', error.response.status, error.response.data);
    }

    return Promise.reject(error);
  }
);

// Helper function with retry logic
export async function fetchWithRetry<T>(
  fn: () => Promise<AxiosResponse<T>>,
  maxRetries = 3,
  delay = 1000
): Promise<T> {
  let lastError: Error | undefined;

  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fn();
      return response.data;
    } catch (error) {
      lastError = error as Error;

      // Don't retry on client errors (4xx)
      if (axios.isAxiosError(error) && error.response && error.response.status >= 400 && error.response.status < 500) {
        throw error;
      }

      // Wait before retrying
      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
      }
    }
  }

  throw lastError || new Error('Unknown error occurred');
}

// API endpoints
export const api = {
  // Health check
  health: () => apiClient.get('/health'),

  // Series
  getSeries: () => apiClient.get('/series'),
  getSeriesById: (id: string) => apiClient.get(`/series/${id}`),
  createSeries: (data: FormData) => apiClient.post('/series', data),
  updateSeries: (id: string, data: FormData) => apiClient.put(`/series/${id}`, data),
  deleteSeries: (id: string) => apiClient.delete(`/series/${id}`),

  // Characters
  getCharacters: () => apiClient.get('/characters'),
  getCharactersBySeries: (seriesId: string) => apiClient.get(`/series/${seriesId}/characters`),
  getCharacterById: (id: string) => apiClient.get(`/characters/${id}`),
  createCharacter: (data: FormData) => apiClient.post('/characters', data),
  updateCharacter: (id: string, data: FormData) => apiClient.put(`/characters/${id}`, data),
  deleteCharacter: (id: string) => apiClient.delete(`/characters/${id}`),

  // Photos
  getPhotos: () => apiClient.get('/photos'),
  getPhotosByCharacter: (characterId: string) => apiClient.get(`/characters/${characterId}/photos`),
  getPhotoById: (id: string) => apiClient.get(`/photos/${id}`),
  createPhoto: (data: FormData) => apiClient.post('/photos', data),
  updatePhoto: (id: string, data: any) => apiClient.put(`/photos/${id}`, data),
  deletePhoto: (id: string) => apiClient.delete(`/photos/${id}`),
  batchUploadPhotos: (data: FormData) => apiClient.post('/photos/batch', data),
};

export default apiClient;
