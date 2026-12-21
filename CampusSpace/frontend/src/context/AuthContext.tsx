import React, { createContext, useContext, useState } from 'react';
import type { UserAccount, UserRole } from '@/types';
import { INITIAL_USERS } from '@/services/mockData';

export interface LoginCredentials {
  role: UserRole;
  identifier?: string;
  department?: string;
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

// Development-only mock credential verification (no backend auth service connected yet).
const DEV_MOCK_PASSCODE = 'demo1234';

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
    clearAllSessionStorage();
    // Store only non-sensitive profile metadata; never store passwords.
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

    if (!creds.password) {
      return { ok: false, error: 'Password is required.' };
    }

    let matchedAccount: UserAccount | undefined;

    if (targetRole === 'student' || targetRole === 'faculty') {
      const idTrim = creds.identifier?.trim();
      if (!idTrim || !creds.department) {
        return {
          ok: false,
          error: `${targetRole === 'student' ? 'Student' : 'Faculty'} ID and Department are required.`,
        };
      }
      matchedAccount = INITIAL_USERS.find(
        (u) =>
          u.identifier.toLowerCase() === idTrim.toLowerCase() &&
          u.department === creds.department
      );
    } else {
      const emailTrim = creds.email?.trim().toLowerCase();
      const idTrim = creds.identifier?.trim().toLowerCase();
      if (!emailTrim || !idTrim) {
        return { ok: false, error: 'Authorized college email and ID are required.' };
      }
      matchedAccount = INITIAL_USERS.find(
        (u) =>
          u.email.toLowerCase() === emailTrim &&
          u.identifier.toLowerCase() === idTrim
      );
    }

    // Verify account exists, is active, password matches, and assigned role matches selected portal
    if (
      !matchedAccount ||
      !matchedAccount.active ||
      matchedAccount.role !== targetRole ||
      creds.password !== DEV_MOCK_PASSCODE
    ) {
      return {
        ok: false,
        error: 'Invalid credentials or you are not authorized for the selected portal.',
      };
    }

    const authenticatedUser: UserAccount = { ...matchedAccount };
    setCurrentUser(authenticatedUser);
    persistSession(authenticatedUser, creds.rememberMe);
    return { ok: true, user: authenticatedUser };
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
