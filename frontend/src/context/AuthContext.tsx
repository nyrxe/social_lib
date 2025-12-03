'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiClient } from '@/src/lib/apiClient';

export interface User {
  id: string;
  email: string;
  username: string;
  avatarUrl: string | null;
  bio: string | null;
  createdAt: string;
  updatedAt: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (emailOrUsername: string, password: string) => Promise<void>;
  register: (email: string, username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshMe: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load token from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      setToken(storedToken);
    }
    setIsLoading(false);
  }, []);

  // Fetch current user when token is available
  useEffect(() => {
    if (token && !user) {
      refreshMe();
    }
  }, [token]);

  const refreshMe = useCallback(async () => {
    if (!token) return;

    try {
      const userData = await apiClient.get<User>('/api/auth/me', token);
      setUser(userData);
    } catch (error) {
      console.error('Failed to fetch user:', error);
      // Token might be invalid, clear it
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
    }
  }, [token]);

  const login = useCallback(
    async (emailOrUsername: string, password: string) => {
      try {
        const response = await apiClient.post<{ user: User; token: string }>(
          '/api/auth/login',
          {
            emailOrUsername,
            password,
          }
        );

        const { user: userData, token: newToken } = response;
        localStorage.setItem('token', newToken);
        setToken(newToken);
        setUser(userData);
      } catch (error) {
        if (error instanceof Error) {
          throw error;
        }
        throw new Error('Login failed');
      }
    },
    []
  );

  const register = useCallback(
    async (email: string, username: string, password: string) => {
      try {
        await apiClient.post<User>('/api/auth/register', {
          email,
          username,
          password,
        });
        // After successful registration, auto-login
        await login(email, password);
      } catch (error) {
        if (error instanceof Error) {
          throw error;
        }
        throw new Error('Registration failed');
      }
    },
    [login]
  );

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        logout,
        refreshMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

