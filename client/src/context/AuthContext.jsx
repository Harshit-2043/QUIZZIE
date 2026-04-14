import React, { createContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/authService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize auth from localStorage
  useEffect(() => {
    const token = localStorage.getItem(import.meta.env.VITE_JWT_KEY || 'accessToken');
    if (token) {
      fetchCurrentUser();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchCurrentUser = useCallback(async () => {
    try {
      const response = await authAPI.getCurrentUser();
      setUser(response.data.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching user:', err);
      localStorage.removeItem(import.meta.env.VITE_JWT_KEY || 'accessToken');
      localStorage.removeItem(import.meta.env.VITE_REFRESH_KEY || 'refreshToken');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (name, email, password, confirmPassword) => {
    try {
      setLoading(true);
      const response = await authAPI.register(name, email, password, confirmPassword);
      const { user, accessToken, refreshToken } = response.data.data;

      localStorage.setItem(import.meta.env.VITE_JWT_KEY || 'accessToken', accessToken);
      localStorage.setItem(import.meta.env.VITE_REFRESH_KEY || 'refreshToken', refreshToken);
      setUser(user);
      setError(null);
      return response.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      setLoading(true);
      const response = await authAPI.login(email, password);
      const { user, accessToken, refreshToken } = response.data.data;

      localStorage.setItem(import.meta.env.VITE_JWT_KEY || 'accessToken', accessToken);
      localStorage.setItem(import.meta.env.VITE_REFRESH_KEY || 'refreshToken', refreshToken);
      setUser(user);
      setError(null);
      return response.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authAPI.logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      localStorage.removeItem(import.meta.env.VITE_JWT_KEY || 'accessToken');
      localStorage.removeItem(import.meta.env.VITE_REFRESH_KEY || 'refreshToken');
      setUser(null);
      setError(null);
    }
  }, []);

  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    register,
    login,
    logout,
    setError
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
