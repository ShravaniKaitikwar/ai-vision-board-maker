import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { BoardData, GoalRecord, UserProfile } from '../types';
import { apiRequest, getAuthToken, setAuthToken } from '../utils/api';

export type AppView = 'landing' | 'dashboard' | 'editor' | 'goals' | 'templates' | 'share';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface AppContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  user: UserProfile | null;
  authLoading: boolean;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  loginDemo: () => Promise<void>;
  logout: () => void;
  boards: BoardData[];
  boardsLoading: boolean;
  refreshBoards: () => Promise<void>;
  goals: GoalRecord[];
  goalsLoading: boolean;
  refreshGoals: () => Promise<void>;
  toasts: ToastMessage[];
  notify: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('lumina_theme');
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [boards, setBoards] = useState<BoardData[]>([]);
  const [boardsLoading, setBoardsLoading] = useState(false);
  const [goals, setGoals] = useState<GoalRecord[]>([]);
  const [goalsLoading, setGoalsLoading] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('lumina_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'light' ? 'dark' : 'light'));
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, type: ToastMessage['type'] = 'success') => {
      const id = `tst_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, message }]);
      setTimeout(() => dismissToast(id), 3600);
    },
    [dismissToast]
  );

  const refreshBoards = useCallback(async () => {
    if (!getAuthToken()) {
      setBoards([]);
      return;
    }
    setBoardsLoading(true);
    try {
      const res = await apiRequest<{ boards: BoardData[] }>('/api/boards');
      setBoards(res.boards);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to load boards', 'error');
    } finally {
      setBoardsLoading(false);
    }
  }, [notify]);

  const refreshGoals = useCallback(async () => {
    if (!getAuthToken()) {
      setGoals([]);
      return;
    }
    setGoalsLoading(true);
    try {
      const res = await apiRequest<{ goals: GoalRecord[] }>('/api/goals');
      setGoals(res.goals);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to load goals', 'error');
    } finally {
      setGoalsLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    const initAuth = async () => {
      const token = getAuthToken();
      if (!token) {
        setAuthLoading(false);
        return;
      }
      try {
        const res = await apiRequest<{ user: UserProfile }>('/api/auth/me');
        setUser(res.user);
      } catch {
        setAuthToken(null);
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };
    initAuth();
  }, []);

  useEffect(() => {
    if (user) {
      refreshBoards();
      refreshGoals();
    } else {
      setBoards([]);
      setGoals([]);
    }
  }, [user, refreshBoards, refreshGoals]);

  const login = async (email: string, password: string) => {
    const res = await apiRequest<{ user: UserProfile; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setAuthToken(res.token);
    setUser(res.user);
    setAuthModalOpen(false);
    notify(`Welcome back, ${res.user.name}`);
  };

  const register = async (name: string, email: string, password: string) => {
    const res = await apiRequest<{ user: UserProfile; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    setAuthToken(res.token);
    setUser(res.user);
    setAuthModalOpen(false);
    notify(`Your dream studio is ready, ${res.user.name}!`);
  };

  const loginDemo = async () => {
    const res = await apiRequest<{ user: UserProfile; token: string }>('/api/auth/demo', {
      method: 'POST',
    });
    setAuthToken(res.token);
    setUser(res.user);
    setAuthModalOpen(false);
    notify('Entered Lumina Demo Studio with saved boards & goals');
  };

  const logout = () => {
    setAuthToken(null);
    setUser(null);
    setBoards([]);
    setGoals([]);
    notify('Signed out of your studio', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        user,
        authLoading,
        authModalOpen,
        setAuthModalOpen,
        login,
        register,
        loginDemo,
        logout,
        boards,
        boardsLoading,
        refreshBoards,
        goals,
        goalsLoading,
        refreshGoals,
        toasts,
        notify,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
