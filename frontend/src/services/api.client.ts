import axios, { AxiosError } from 'axios';
import type { ApiErrorResponse } from '../types/api.types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request Interceptor: Attach correlation ID and Bearer token if present
apiClient.interceptors.request.use(
  (config) => {
    // Generate unique client-side Request ID for traceability
    config.headers['X-Request-ID'] = `req-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
    
    // In later auth phase, tokens will be attached from TokenService
    const token = localStorage.getItem('campus_care_access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Standardized error extraction
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    if (error.response?.data) {
      console.warn(`[API Error ${error.response.status}]:`, error.response.data.message);
    } else {
      console.error('[API Network Error]:', error.message);
    }
    return Promise.reject(error);
  }
);
