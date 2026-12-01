import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ApiError } from '../lib/api';
import { clearSession, getCurrentUser, getStoredSession, loginApi, registerApi, saveSession } from '../services/authService';
import { RegisterPayload, User } from '../types/auth';

type Result = { success: boolean; message?: string; user?: User };

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isRestoring: boolean;
  login: (email: string, password: string) => Promise<Result>;
  register: (payload: RegisterPayload) => Promise<Result>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);

  // Restore the saved session, then confirm it with the server.
  useEffect(() => {
    let active = true;
    (async () => {
      const stored = await getStoredSession();
      if (!stored.token) {
        if (active) setIsRestoring(false);
        return;
      }
      if (active) {
        setToken(stored.token);
        setUser(stored.user);
      }
      try {
        const fresh = await getCurrentUser(stored.token);
        if (!active) return;
        setUser(fresh);
        await saveSession(stored.token, fresh);
      } catch (error) {
        // An expired or invalid token signs the user out; a network error keeps the cached session.
        if (active && error instanceof ApiError && error.status === 401) {
          await clearSession();
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setIsRestoring(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<Result> => {
    try {
      const session = await loginApi(email, password);
      let fullUser = session.user;
      try {
        fullUser = await getCurrentUser(session.token);
      } catch {
        // Fall back to the login payload if /me is unavailable.
      }
      await saveSession(session.token, fullUser);
      setToken(session.token);
      setUser(fullUser);
      return { success: true, user: fullUser };
    } catch (error: any) {
      return { success: false, message: error?.message || 'Log in didn’t work. Try again.' };
    }
  }, []);

  const register = useCallback(
    async (payload: RegisterPayload): Promise<Result> => {
      try {
        await registerApi(payload);
      } catch (error: any) {
        return { success: false, message: error?.message || 'Your account wasn’t created. Try again.' };
      }
      const signedIn = await login(payload.email, payload.password);
      if (!signedIn.success) {
        return { success: false, message: 'Account created. Log in with your new email and password.' };
      }
      return signedIn;
    },
    [login]
  );

  const logout = useCallback(async () => {
    await clearSession();
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, token, isAuthenticated: Boolean(user && token), isRestoring, login, register, logout }),
    [user, token, isRestoring, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
