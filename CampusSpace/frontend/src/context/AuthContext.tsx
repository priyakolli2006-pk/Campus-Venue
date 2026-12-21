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
  isLoading: boolean;
  login: (creds: LoginCredentials) => { ok: boolean; error?: string; user?: UserAccount };
  logout: () => void;
  updateProfile: (updates: Partial<Pick<UserAccount, 'fullName' | 'phone' | 'designation'>>) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const SESSION_KEY = 'campusspace_demo_session_v2';
const VALID_ROLES: UserRole[] = ['student', 'faculty', 'admin', 'superadmin'];

function normalizeRole(role: unknown): UserRole | null {
  if (typeof role !== 'string') return null;
  const cleaned = role.trim().toLowerCase() as UserRole;
  return VALID_ROLES.includes(cleaned) ? cleaned : null;
}

function clearAllSessionStorage() {
  try {
    window.localStorage.removeItem(SESSION_KEY);
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

function loadInitialUser(): UserAccount | null {
  try {
    const raw =
      window.sessionStorage.getItem(SESSION_KEY) ||
      window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<UserAccount>;
    const validRole = normalizeRole(parsed?.role);
    if (!parsed || typeof parsed.id !== 'string' || !validRole || !parsed.fullName) {
      clearAllSessionStorage();
      return null;
    }

    return {
      ...(parsed as UserAccount),
      role: validRole,
    };
  } catch {
    clearAllSessionStorage();
    return null;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(loadInitialUser);
  const [isLoading] = useState<boolean>(false);

  const persistSession = (user: UserAccount, rememberMe?: boolean) => {
    // Always clear both storages first so switching accounts never retains stale permissions.
    clearAllSessionStorage();
    const serialized = JSON.stringify(user);
    if (rememberMe) {
      window.localStorage.setItem(SESSION_KEY, serialized);
    } else {
      window.sessionStorage.setItem(SESSION_KEY, serialized);
    }
  };

  const login = (creds: LoginCredentials): { ok: boolean; error?: string; user?: UserAccount } => {
    const targetRole = normalizeRole(creds.role);
    if (!targetRole) {
      return { ok: false, error: 'Unsupported role selected.' };
    }

    if (!creds.password || creds.password.trim().length < 4) {
      return { ok: false, error: 'Password must be at least 4 characters.' };
    }

    if (targetRole === 'student') {
      if (!creds.identifier?.trim() || !creds.department) {
        return { ok: false, error: 'Student ID and Department are required.' };
      }
      const base = INITIAL_USERS.find((u) => u.role === 'student')!;
      const matched: UserAccount =
        INITIAL_USERS.find(
          (u) => u.role === 'student' && u.identifier === creds.identifier?.trim()
        ) || {
          ...base,
          role: 'student',
          identifier: creds.identifier.trim(),
          department: creds.department,
        };
      const normalizedUser: UserAccount = { ...matched, role: 'student' };
      setCurrentUser(normalizedUser);
      persistSession(normalizedUser, creds.rememberMe);
      return { ok: true, user: normalizedUser };
    }

    if (targetRole === 'faculty') {
      if (!creds.identifier?.trim() || !creds.department) {
        return { ok: false, error: 'Faculty ID and Department are required.' };
      }
      const base = INITIAL_USERS.find((u) => u.role === 'faculty')!;
      const matched: UserAccount =
        INITIAL_USERS.find(
          (u) => u.role === 'faculty' && u.identifier === creds.identifier?.trim()
        ) || {
          ...base,
          role: 'faculty',
          identifier: creds.identifier.trim(),
          department: creds.department,
        };
      const normalizedUser: UserAccount = { ...matched, role: 'faculty' };
      setCurrentUser(normalizedUser);
      persistSession(normalizedUser, creds.rememberMe);
      return { ok: true, user: normalizedUser };
    }

    if (targetRole === 'admin') {
      if (!creds.fullName?.trim() || !creds.email?.trim() || !creds.identifier?.trim()) {
        return { ok: false, error: 'Full Name, College Email, and Employee ID are required.' };
      }
      const base = INITIAL_USERS.find((u) => u.role === 'admin')!;
      const matched: UserAccount = {
        ...base,
        role: 'admin',
        fullName: creds.fullName.trim(),
        email: creds.email.trim(),
        identifier: creds.identifier.trim(),
      };
      setCurrentUser(matched);
      persistSession(matched, creds.rememberMe);
      return { ok: true, user: matched };
    }

    if (targetRole === 'superadmin') {
      if (!creds.fullName?.trim() || !creds.email?.trim() || !creds.identifier?.trim()) {
        return {
          ok: false,
          error: 'Full Name, Institutional Email, and Super Admin ID are required.',
        };
      }
      const base = INITIAL_USERS.find((u) => u.role === 'superadmin')!;
      const matched: UserAccount = {
        ...base,
        role: 'superadmin',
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
    clearAllSessionStorage();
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
        isLoading,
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
