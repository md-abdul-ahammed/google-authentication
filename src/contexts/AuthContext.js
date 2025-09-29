import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiClient } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user;

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('accessToken');
      console.log('🔍 AuthContext - Token found:', !!token);
      
      if (token) {
        try {
          // First try to get user data from localStorage (from Google OAuth)
          const storedUserData = localStorage.getItem('userData');
          console.log('🔍 AuthContext - Stored user data:', storedUserData);
          
          if (storedUserData) {
            const parsedUserData = JSON.parse(storedUserData);
            console.log('🔍 AuthContext - Parsed user data:', parsedUserData);
            setUser(parsedUserData);
          }
          
          // Then try to fetch fresh data from API
          console.log('🔍 AuthContext - Fetching profile from API...');
          const response = await apiClient.getProfile();
          console.log('🔍 AuthContext - API response:', response.data);
          
          // Handle API response structure
          const userData = response.data?.data || response.data;
          console.log('🔍 AuthContext - Extracted user data:', userData);
          setUser(userData);
        } catch (error) {
          console.error('❌ AuthContext - Failed to fetch user profile:', error);
          // If API fails but we have stored data, keep using it
          const storedUserData = localStorage.getItem('userData');
          if (!storedUserData) {
            console.log('❌ AuthContext - No stored data, clearing tokens');
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
          }
        }
      } else {
        console.log('❌ AuthContext - No token found');
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await apiClient.login({ email, password });
      const { accessToken, refreshToken, user: userData } = response.data;
      
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      setUser(userData);
    } catch (error) {
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      const response = await apiClient.register(userData);
      return response.data;
    } catch (error) {
      throw error;
    }
  };

  const googleLogin = async () => {
    try {
      // Option 1: Simple GET method (backend handles everything)
      const backendGoogleAuthUrl = `${process.env.REACT_APP_API_BASE_URL}/auth/google`;
      window.location.href = backendGoogleAuthUrl;
    } catch (error) {
      throw error;
    }
  };


  const logout = async () => {
    try {
      await apiClient.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      setUser(null);
    }
  };

  const refreshUser = async () => {
    try {
      const response = await apiClient.getProfile();
      console.log('🔍 refreshUser - API response:', response.data);
      
      // Handle API response structure
      const userData = response.data?.data || response.data;
      console.log('🔍 refreshUser - Extracted user data:', userData);
      setUser(userData);
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  };

  const value = {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    googleLogin,
    logout,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
