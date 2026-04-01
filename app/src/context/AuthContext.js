import React, { createContext, useContext, useState, useEffect } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { authService } from '../services/dataService';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for stored token on app start
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      let storedToken;
      if (Platform.OS === 'web') {
        storedToken = localStorage.getItem('token');
      } else {
        storedToken = await SecureStore.getItemAsync('token');
      }
      
      if (storedToken) {
        setToken(storedToken);
        const profile = await authService.getProfile();
        setUser(profile);
      }
    } catch (error) {
      console.log('Error de carga de sesión:', error);
      if (Platform.OS === 'web') {
        localStorage.removeItem('token');
      } else {
        await SecureStore.deleteItemAsync('token');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password) => {
    const data = await authService.login(email, password);
    try {
      if (Platform.OS === 'web') {
        localStorage.setItem('token', data.token);
      } else {
        await SecureStore.setItemAsync('token', data.token);
      }
    } catch (e) {
      console.log('Persistencia fallida:', e);
    }
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const register = async (name, email, password) => {
    const data = await authService.register(name, email, password);
    await SecureStore.setItemAsync('token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const loginAsGuest = async () => {
    const guestData = {
      token: 'guest_token_' + Date.now(),
      user: {
        _id: 'guest',
        name: 'Invitado',
        email: 'invitado@scoreapp.com',
        avatar: '',
      }
    };
    try {
      if (Platform.OS === 'web') {
        localStorage.setItem('token', guestData.token);
      } else {
        await SecureStore.setItemAsync('token', guestData.token);
      }
    } catch (e) {
      console.log('Error de persistencia (esperado en web a veces):', e);
    }
    
    setToken(guestData.token);
    setUser(guestData.user);
    return guestData;
  };

  const logout = async () => {
    try {
      if (Platform.OS === 'web') {
        localStorage.removeItem('token');
      } else {
        await SecureStore.deleteItemAsync('token');
      }
    } catch (e) {
      console.log('Error de salida:', e);
    }
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    isLoading,
    isAuthenticated: !!token,
    login,
    register,
    loginAsGuest,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
