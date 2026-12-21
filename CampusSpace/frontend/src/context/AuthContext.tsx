import React, { createContext, useContext, useEffect, useState } from 'react';
<<<<<<< Updated upstream
import {
  browserLocalPersistence,
  browserSessionPersistence,
  onIdTokenChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import type { UserAccount, UserRole } from '@/types';
import { INITIAL_USERS } from '@/services/mockData';
import { getFirebaseServices, shouldUseFirebase } from '@/services/firebase';
import { campusApi, extractCallableError } from '@/services/campusApi';
import {
  AUTH_MESSAGES,
  isValidEmailFormat,
  mapFirebaseAuthError,
} from '@/services/authMessages';
=======
import type { UserAccount, UserRole } from '@/types';
>>>>>>> Stashed changes

export interface LoginCredentials {
  identifier: string;
  password: string;
  rememberMe?: boolean;
}

<<<<<<< Updated upstream
export interface AuthResult {
  ok: boolean;
  error?: string;
  message?: string;
  user?: UserAccount;
  mustChangePassword?: boolean;
=======
interface AuthResult {
  ok: boolean;
  error?: string;
  user?: UserAccount;
>>>>>>> Stashed changes
}

interface AuthContextValue {
  currentUser: UserAccount | null;
  isAuthenticated: boolean;
  isLoading: boolean;
<<<<<<< Updated upstream
  mustChangePassword: boolean;
  usingFirebase: boolean;
  login: (creds: LoginCredentials) => Promise<AuthResult>;
  logout: () => Promise<AuthResult>;
  sendPasswordReset: (email: string, identifier?: string) => Promise<AuthResult>;
  completePasswordChange: (newPassword: string, confirmPassword: string) => Promise<AuthResult>;
  updateProfile: (
    updates: Partial<Pick<UserAccount, 'fullName' | 'phone' | 'designation'>>
  ) => Promise<AuthResult>;
=======
  login: (creds: LoginCredentials) => Promise<AuthResult>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<Pick<UserAccount, 'fullName' | 'phone' | 'designation'>>) => void;
>>>>>>> Stashed changes
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const LEGACY_SESSION_KEY = 'campusspace_demo_session_v2';
const VALID_ROLES: UserRole[] = ['student', 'faculty', 'admin', 'superadmin'];

<<<<<<< Updated upstream
// Development-only mock credential verification; never enabled in production builds or Firebase mode.
const DEV_MOCK_PASSCODE = 'demo1234';
const DEV_DEMO_IDS = new Set([
  'STU-2026-0412',
  'FAC-CSE-108',
  'EMP-ADM-301',
  'SADM-001',
]);

function normalizeFrontendRole(role: unknown): UserRole | null {
=======
function normalizeRole(role: unknown): UserRole | null {
>>>>>>> Stashed changes
  if (typeof role !== 'string') return null;
  const cleaned = role.trim().toLowerCase().replace(/[^a-z]/g, '');
  if (cleaned === 'superadmin') return 'superadmin';
  if (cleaned === 'coordinator' || cleaned === 'hod') return 'faculty';
  if (cleaned === 'maintenance') return 'admin';
  return VALID_ROLES.includes(cleaned as UserRole) ? (cleaned as UserRole) : null;
}

function clearLegacyStorage() {
  try {
    window.localStorage.removeItem(LEGACY_SESSION_KEY);
    window.sessionStorage.removeItem(LEGACY_SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

<<<<<<< Updated upstream
function loadInitialDemoUser(): UserAccount | null {
  if (shouldUseFirebase()) return null;
  try {
    const raw =
      window.sessionStorage.getItem(SESSION_KEY) ||
      window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<UserAccount>;
    const validRole = normalizeFrontendRole(parsed?.role);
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
  const usingFirebase = shouldUseFirebase();
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(loadInitialDemoUser);
  const [isLoading, setIsLoading] = useState<boolean>(usingFirebase);
  const [mustChangePassword, setMustChangePassword] = useState<boolean>(false);

  // Real Firebase session restoration & expiry monitoring
  useEffect(() => {
    if (!usingFirebase) {
      setIsLoading(false);
      return;
    }

    const { auth } = getFirebaseServices();
    const unsubscribe = onIdTokenChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setCurrentUser(null);
        setMustChangePassword(false);
        setIsLoading(false);
        return;
      }

      try {
        const res = await campusApi.validateSession();
        const role = normalizeFrontendRole(res.data.user.role);
        if (!role) {
          await signOut(auth);
          setCurrentUser(null);
          setMustChangePassword(false);
        } else {
          setCurrentUser({
            ...res.data.user,
            id: res.data.user.id || fbUser.uid,
            role,
          });
          setMustChangePassword(Boolean(res.data.mustChangePassword));
        }
      } catch {
        // Token expired, revoked, or account deactivated
        await signOut(auth).catch(() => undefined);
        setCurrentUser(null);
        setMustChangePassword(false);
      } finally {
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, [usingFirebase]);

  const persistDemoSession = (user: UserAccount, rememberMe?: boolean) => {
    clearAllSessionStorage();
    const serialized = JSON.stringify(user);
    if (rememberMe) {
      window.localStorage.setItem(SESSION_KEY, serialized);
    } else {
      window.sessionStorage.setItem(SESSION_KEY, serialized);
=======
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(import.meta.env.DEV);

  // Restore server-verified HttpOnly cookie session on initial load (dev only).
  useEffect(() => {
    clearLegacyStorage();
    if (!import.meta.env.DEV) {
      setIsLoading(false);
      return;
>>>>>>> Stashed changes
    }

<<<<<<< Updated upstream
  const login = async (creds: LoginCredentials): Promise<AuthResult> => {
    const rawId = creds.identifier?.trim() || '';
    if (!rawId) {
      return { ok: false, error: AUTH_MESSAGES.EMPTY_EMAIL };
    }
    if (!creds.password) {
      return { ok: false, error: AUTH_MESSAGES.EMPTY_PASSWORD };
    }

    if (usingFirebase) {
      if (creds.password.length < 8) {
        return { ok: false, error: AUTH_MESSAGES.PASSWORD_TOO_SHORT };
      }

      try {
        let email = rawId;
        if (!rawId.includes('@')) {
          // Resolve Login ID / Institutional ID via trusted backend callable
          const resolved = await campusApi.resolveLoginIdentifier(rawId);
          email = resolved.data.email;
        } else if (!isValidEmailFormat(rawId)) {
          return { ok: false, error: AUTH_MESSAGES.INVALID_EMAIL };
        }

        const { auth } = getFirebaseServices();
        await setPersistence(
          auth,
          creds.rememberMe ? browserLocalPersistence : browserSessionPersistence
        );
        await signInWithEmailAndPassword(auth, email, creds.password);

        const sessionRes = await campusApi.validateSession();
        const role = normalizeFrontendRole(sessionRes.data.user.role);
        if (!role) {
          await signOut(auth);
          return { ok: false, error: AUTH_MESSAGES.ACCOUNT_DISABLED };
        }

        const verifiedUser: UserAccount = {
          ...sessionRes.data.user,
          role,
        };
        setCurrentUser(verifiedUser);
        setMustChangePassword(Boolean(sessionRes.data.mustChangePassword));
        return {
          ok: true,
          user: verifiedUser,
          mustChangePassword: Boolean(sessionRes.data.mustChangePassword),
          message: AUTH_MESSAGES.LOGIN_SUCCESS,
        };
      } catch (err) {
        return { ok: false, error: mapFirebaseAuthError(err) };
      }
    }

    // Explicitly gated development-only demo mode (disabled in production builds)
    if (!import.meta.env.DEV) {
      return {
        ok: false,
        error: 'Firebase authentication is not configured. Please set VITE_FIREBASE_* environment variables.',
      };
    }

    const normalizedId = rawId.toUpperCase();
    const matchedAccount = INITIAL_USERS.find(
      (u) => u.identifier.toUpperCase() === normalizedId || u.email.toLowerCase() === rawId.toLowerCase()
    );
    const verifiedRole = matchedAccount ? normalizeFrontendRole(matchedAccount.role) : null;

    if (
      !matchedAccount ||
      !DEV_DEMO_IDS.has(matchedAccount.identifier.toUpperCase()) ||
      !matchedAccount.active ||
      !verifiedRole ||
      creds.password !== DEV_MOCK_PASSCODE
    ) {
      return { ok: false, error: AUTH_MESSAGES.WRONG_PASSWORD };
    }

    const authenticatedUser: UserAccount = {
      ...matchedAccount,
      role: verifiedRole,
    };
    setCurrentUser(authenticatedUser);
    persistDemoSession(authenticatedUser, creds.rememberMe);
    return { ok: true, user: authenticatedUser, message: AUTH_MESSAGES.LOGIN_SUCCESS };
  };

  const logout = async (): Promise<AuthResult> => {
    if (usingFirebase) {
      try {
        const { auth } = getFirebaseServices();
        await signOut(auth);
      } catch (err) {
        return { ok: false, error: mapFirebaseAuthError(err) };
      }
    }
    setCurrentUser(null);
    setMustChangePassword(false);
    clearAllSessionStorage();
    return { ok: true, message: AUTH_MESSAGES.LOGOUT_SUCCESS };
=======
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/dev-auth/session', {
          method: 'GET',
          credentials: 'include',
        });
        if (!res.ok) {
          if (!cancelled) setCurrentUser(null);
          return;
        }
        const data = (await res.json()) as { ok?: boolean; user?: Partial<UserAccount> };
        const validRole = normalizeRole(data.user?.role);
        if (!cancelled && data.ok && data.user && data.user.id && validRole) {
          setCurrentUser({ ...(data.user as UserAccount), role: validRole });
        } else if (!cancelled) {
          setCurrentUser(null);
        }
      } catch {
        if (!cancelled) setCurrentUser(null);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (creds: LoginCredentials): Promise<AuthResult> => {
    if (!import.meta.env.DEV) {
      return {
        ok: false,
        error: 'Authentication service is not configured for production.',
      };
    }

    const idTrim = creds.identifier?.trim();
    if (!idTrim || !creds.password) {
      return { ok: false, error: 'Institutional ID and password are required.' };
    }

    try {
      const res = await fetch('/api/dev-auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          identifier: idTrim,
          password: creds.password,
          rememberMe: Boolean(creds.rememberMe),
        }),
      });

      const rawText = await res.text();
      let data: { ok?: boolean; error?: string; user?: Partial<UserAccount> } = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = {};
      }

      if (res.status >= 500) {
        return {
          ok: false,
          error:
            data.error ||
            'Authentication service error. Ensure the backend dev auth server is running.',
        };
      }

      if (res.status === 404) {
        return {
          ok: false,
          error: 'Authentication endpoint not found (/api/dev-auth/login). Restart the dev server.',
        };
      }

      const validRole = normalizeRole(data.user?.role);
      if (!res.ok || !data.ok || !data.user || !data.user.id || !validRole) {
        return {
          ok: false,
          error: data.error || 'Invalid institutional ID or password.',
        };
      }

      const authenticatedUser: UserAccount = {
        ...(data.user as UserAccount),
        role: validRole,
      };
      setCurrentUser(authenticatedUser);
      return { ok: true, user: authenticatedUser };
    } catch {
      return {
        ok: false,
        error: 'Authentication server is unreachable. Start the backend dev auth server.',
      };
    }
  };

  const logout = async (): Promise<void> => {
    setCurrentUser(null);
    clearLegacyStorage();
    if (import.meta.env.DEV) {
      try {
        await fetch('/api/dev-auth/logout', {
          method: 'POST',
          credentials: 'include',
        });
      } catch {
        // Ignore network errors on logout
      }
    }
>>>>>>> Stashed changes
  };

  const sendPasswordReset = async (email: string, identifier?: string): Promise<AuthResult> => {
    const trimmed = email.trim();
    if (!trimmed) return { ok: false, error: AUTH_MESSAGES.EMPTY_EMAIL };
    if (!isValidEmailFormat(trimmed)) return { ok: false, error: AUTH_MESSAGES.INVALID_EMAIL };

    if (!usingFirebase) {
      return {
        ok: false,
        error: 'Firebase is not configured yet. Set VITE_FIREBASE_* environment variables to send real reset emails.',
      };
    }

    try {
      await campusApi.verifyPasswordResetEligibility(trimmed, identifier?.trim() || undefined);
      const { auth } = getFirebaseServices();
      await sendPasswordResetEmail(auth, trimmed);
      return { ok: true, message: `Password reset link sent to ${trimmed}.` };
    } catch (err) {
      return { ok: false, error: mapFirebaseAuthError(err) };
    }
  };

  const completePasswordChange = async (
    newPassword: string,
    confirmPassword: string
  ): Promise<AuthResult> => {
    if (!newPassword) return { ok: false, error: AUTH_MESSAGES.EMPTY_PASSWORD };
    if (newPassword.length < 8) return { ok: false, error: AUTH_MESSAGES.PASSWORD_TOO_SHORT };
    if (newPassword !== confirmPassword) return { ok: false, error: AUTH_MESSAGES.PASSWORD_MISMATCH };

    if (!usingFirebase) {
      return { ok: false, error: 'Password changes require Firebase Authentication.' };
    }

    try {
      await campusApi.changeInitialPassword(newPassword, confirmPassword);
      const { auth } = getFirebaseServices();
      await auth.currentUser?.getIdToken(true);
      setMustChangePassword(false);
      return { ok: true, message: 'Password updated successfully.' };
    } catch (err) {
      return { ok: false, error: extractCallableError(err) };
    }
  };

  const updateProfile = async (
    updates: Partial<Pick<UserAccount, 'fullName' | 'phone' | 'designation'>>
<<<<<<< Updated upstream
  ): Promise<AuthResult> => {
    if (usingFirebase) {
      try {
        const res = await campusApi.updateMyProfile(updates);
        const role = normalizeFrontendRole(res.data.role) || currentUser?.role || 'student';
        setCurrentUser({ ...res.data, role });
        return { ok: true, user: { ...res.data, role }, message: 'Profile updated successfully.' };
      } catch (err) {
        return { ok: false, error: extractCallableError(err) };
      }
    }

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
    return { ok: true, message: 'Profile updated (demo mode).' };
=======
  ) => {
    setCurrentUser((prev) => (prev ? { ...prev, ...updates } : prev));
>>>>>>> Stashed changes
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: Boolean(currentUser),
        isLoading,
        mustChangePassword,
        usingFirebase,
        login,
        logout,
        sendPasswordReset,
        completePasswordChange,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
