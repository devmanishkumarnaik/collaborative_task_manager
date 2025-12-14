import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Don't redirect on 401 - let the component handle it
    // Only log the error for debugging
    if (error.response?.status === 401) {
      console.log('Unauthorized request - user not authenticated');
    }
    return Promise.reject(error);
  }
);
