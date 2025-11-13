import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as api from '../api/client';
import { AuthState, AuthUser } from './types';

type AuthContextValue = AuthState & {
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = 'recallHeroAuth';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({ token: null, user: null, isLoading: true, error: null });

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as { token: string; user?: AuthUser | null };
          setState({ token: parsed.token || null, user: (parsed.user as any) || null, isLoading: false, error: null });
        } else {
          setState((s) => ({ ...s, isLoading: false }));
        }
      } catch (e) {
        setState((s) => ({ ...s, isLoading: false }));
      }
    })();
  }, []);

  const persist = useCallback(async (token: string, user?: AuthUser | null) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user: user || null }));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setState((s) => ({ ...s, isLoading: true, error: null }));
    try {
      const res = await api.login(email, password);
      await persist(res.token, (res as any).user || null);
      setState({ token: res.token, user: (res as any).user || null, isLoading: false, error: null });
    } catch (e: any) {
      setState((s) => ({ ...s, isLoading: false, error: e?.message || 'Login failed' }));
      throw e;
    }
  }, [persist]);

  const register = useCallback(async (name: string, email: string, password: string) => {
    setState((s) => ({ ...s, isLoading: true, error: null }));
    try {
      const res = await api.register(name, email, password);
      await persist(res.token, (res as any).user || null);
      setState({ token: res.token, user: (res as any).user || null, isLoading: false, error: null });
    } catch (e: any) {
      setState((s) => ({ ...s, isLoading: false, error: e?.message || 'Registration failed' }));
      throw e;
    }
  }, [persist]);

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setState({ token: null, user: null, isLoading: false, error: null });
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    ...state,
    login,
    register,
    logout,
  }), [state, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

