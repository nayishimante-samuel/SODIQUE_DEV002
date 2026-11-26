import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const response = await api.get('/auth/status');
      const nextAdmin = response.data.admin || null;
      setAdmin(nextAdmin);
      return nextAdmin;
    } catch {
      setAdmin(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const handleUnauthorized = () => setAdmin(null);
    window.addEventListener('seh:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('seh:unauthorized', handleUnauthorized);
  }, [refresh]);

  const login = useCallback(async (email, password) => {
    const response = await api.post('/auth/login', { email, password }, { skipCsrf: true });
    setAdmin(response.data.admin);
    return response.data.admin;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Clear the local session even if the server session already expired.
    } finally {
      setAdmin(null);
    }
  }, []);

  const changePassword = useCallback(async (currentPassword, newPassword) => {
    const response = await api.post('/auth/change-password', { currentPassword, newPassword });
    setAdmin(response.data.admin);
    return response.data.admin;
  }, []);

  const value = useMemo(() => ({
    admin,
    loading,
    login,
    logout,
    changePassword,
    refresh,
    isAuthenticated: Boolean(admin)
  }), [admin, loading, login, logout, changePassword, refresh]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
