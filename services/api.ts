import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// We use 10.0.2.2 for Android Emulators. If testing on a real device, change this to your machine's local IP.
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3001';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to attach the JWT token
api.interceptors.request.use(
  async (config) => {
    const token = await SecureStore.getItemAsync('userToken');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle 401 Unauthorized globally
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Depending on setup, you might want to automatically clear token and redirect here
      // But we will handle logout mostly in the AuthContext.
      console.warn('Unauthorized access. Token might be expired.');
    }
    return Promise.reject(error);
  }
);
