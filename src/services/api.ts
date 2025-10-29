import axios from 'axios';
import { API_CONFIG } from '@/utils/constants';

const api = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeout,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: add API key
api.interceptors.request.use((config) => {
  if (API_CONFIG.apiKey) {
    config.headers['X-API-Key'] = API_CONFIG.apiKey;
  }
  return config;
});

// Response interceptor: handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.error('Unauthorized access');
    }
    return Promise.reject(error);
  }
);

export default api;
