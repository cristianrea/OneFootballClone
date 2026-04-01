import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// ⚠️ USA localhost para la web o tu IP para dispositivos físicos
const API_URL = 'http://localhost:5001/api'; // Cambiado a localhost para mayor compatibilidad en web
// const API_URL = 'http://192.168.100.24:5001/api'; // Tu IP local actual por si usas el celular

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token automáticamente
api.interceptors.request.use(
  async (config) => {
    let token;
    if (typeof window !== 'undefined' && window.localStorage) {
      token = localStorage.getItem('token');
    } else {
      try {
        token = await SecureStore.getItemAsync('token');
      } catch (e) {
        console.log('SecureStore no disponible');
      }
    }
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor para manejar errores de respuesta
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.removeItem('token');
      } else {
        await SecureStore.deleteItemAsync('token');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
