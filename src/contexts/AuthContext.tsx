import { createContext, useContext, useMemo, useState, useCallback, type ReactNode } from 'react';
import { api, getAdminToken } from '../api/client';

interface AuthContextValue {
  isAdmin: boolean;
  login: (password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(() => Boolean(getAdminToken()));

  const login = useCallback(async (password: string) => {
    await api.login(password);
    setIsAdmin(true);
  }, []);

  const logout = useCallback(() => {
    api.logout();
    setIsAdmin(false);
  }, []);

  const value = useMemo(() => ({ isAdmin, login, logout }), [isAdmin, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
