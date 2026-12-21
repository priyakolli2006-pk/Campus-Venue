import React, { createContext, useContext, useState } from 'react';
import type { UserAccount, UserRole } from '@/types';
import { INITIAL_USERS } from '@/services/mockData';

export interface LoginCredentials {
  identifier: string;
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

// Development-only mock credential verification; never enabled in production builds.
const DEV_MOCK_PASSCODE = 'demo1234';
const DEV_DEMO_IDS = new Set([
  'STU-2026-0412',
  'FAC-CSE-108',
  'EMP-ADM-301',
  'SADM-001',
]);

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
    if (!import.meta.env.DEV) {
      return {
        ok: false,
        error: 'Demo authentication is disabled in production. Connect a backend auth service.',
      };
    }

    const idTrim = creds.identifier?.trim();
    if (!idTrim || !creds.password) {
      return { ok: false, error: 'Institutional ID and password are required.' };
    }

    const normalizedId = idTrim.toUpperCase();
    const matchedAccount = INITIAL_USERS.find(
      (u) => u.identifier.toUpperCase() === normalizedId
    );

    const verifiedRole = matchedAccount ? normalizeRole(matchedAccount.role) : null;

    // Verify account is an enabled dev demo account, active, has a valid role, and password matches.
    if (
      !DEV_DEMO_IDS.has(normalizedId) ||
      !matchedAccount ||
      !matchedAccount.active ||
      !verifiedRole ||
      creds.password !== DEV_MOCK_PASSCODE
    ) {
      return {
        ok: false,
        error: 'Invalid institutional ID or password.',
      };
    }

    const authenticatedUser: UserAccount = {
      ...matchedAccount,
      role: verifiedRole,
    };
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
