import React, { createContext, useContext, useState } from 'react';
import type { UserAccount, UserRole } from '@/types';
import { INITIAL_USERS } from '@/services/mockData';

export interface LoginCredentials {
  role: UserRole;
  identifier?: string;
  department?: string;
  fullName?: string;
  email?: string;
  password: string;
  rememberMe?: boolean;
}

interface AuthContextValue {
  currentUser: UserAccount | null;
  isAuthenticated: boolean;
  login: (creds: LoginCredentials) => { ok: boolean; error?: string; user?: UserAccount };
  logout: () => void;
  updateProfile: (updates: Partial<Pick<UserAccount, 'fullName' | 'phone' | 'designation'>>) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const SESSION_KEY = 'campusspace_demo_session_v2';

function loadInitialUser(): UserAccount | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY) || window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserAccount;
  } catch {
    return null;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(loadInitialUser);

  const persistSession = (user: UserAccount, rememberMe?: boolean) => {
    // Store only non-sensitive profile metadata for demo continuity; never store passwords.
    const serialized = JSON.stringify(user);
    if (rememberMe) {
      window.localStorage.setItem(SESSION_KEY, serialized);
    } else {
      window.sessionStorage.setItem(SESSION_KEY, serialized);
    }
  };

  const login = (creds: LoginCredentials): { ok: boolean; error?: string; user?: UserAccount } => {
    if (!creds.password || creds.password.trim().length < 4) {
      return { ok: false, error: 'Password must be at least 4 characters.' };
    }

    if (creds.role === 'student') {
      if (!creds.identifier?.trim() || !creds.department) {
        return { ok: false, error: 'Student ID and Department are required.' };
      }
      const matched: UserAccount =
        INITIAL_USERS.find((u) => u.role === 'student' && u.identifier === creds.identifier?.trim()) || {
          ...INITIAL_USERS[0],
          identifier: creds.identifier.trim(),
          department: creds.department,
        };
      setCurrentUser(matched);
      persistSession(matched, creds.rememberMe);
      return { ok: true, user: matched };
    }

    if (creds.role === 'faculty') {
      if (!creds.identifier?.trim() || !creds.department) {
        return { ok: false, error: 'Faculty ID and Department are required.' };
      }
      const matched: UserAccount =
        INITIAL_USERS.find((u) => u.role === 'faculty' && u.identifier === creds.identifier?.trim()) || {
          ...INITIAL_USERS[2],
          identifier: creds.identifier.trim(),
          department: creds.department,
        };
      setCurrentUser(matched);
      persistSession(matched, creds.rememberMe);
      return { ok: true, user: matched };
    }

    if (creds.role === 'admin') {
      if (!creds.fullName?.trim() || !creds.email?.trim() || !creds.identifier?.trim()) {
        return { ok: false, error: 'Full Name, College Email, and Employee ID are required.' };
      }
      const matched: UserAccount = {
        ...INITIAL_USERS[4],
        fullName: creds.fullName.trim(),
        email: creds.email.trim(),
        identifier: creds.identifier.trim(),
      };
      setCurrentUser(matched);
      persistSession(matched, creds.rememberMe);
      return { ok: true, user: matched };
    }

    if (creds.role === 'superadmin') {
      if (!creds.fullName?.trim() || !creds.email?.trim() || !creds.identifier?.trim()) {
        return {
          ok: false,
          error: 'Full Name, Institutional Email, and Super Admin ID are required.',
        };
      }
      const matched: UserAccount = {
        ...INITIAL_USERS[6],
        fullName: creds.fullName.trim(),
        email: creds.email.trim(),
        identifier: creds.identifier.trim(),
      };
      setCurrentUser(matched);
      persistSession(matched, creds.rememberMe);
      return { ok: true, user: matched };
    }

    return { ok: false, error: 'Unsupported role selected.' };
  };

  const logout = () => {
    setCurrentUser(null);
    window.localStorage.removeItem(SESSION_KEY);
    window.sessionStorage.removeItem(SESSION_KEY);
  };

  const updateProfile = (
    updates: Partial<Pick<UserAccount, 'fullName' | 'phone' | 'designation'>>
  ) => {
    setCurrentUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...updates };
      if (window.localStorage.getItem(SESSION_KEY)) {
        window.localStorage.setItem(SESSION_KEY, JSON.stringify(next));
      } else {
        window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
      }
      return next;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: Boolean(currentUser),
        login,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
