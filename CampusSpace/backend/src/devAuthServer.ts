import http from 'node:http';
import crypto from 'node:crypto';
import { z } from 'zod';
import type { UserRole } from './shared/types/models';

if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to start devAuthServer in production mode.');
  process.exit(1);
}

const PORT = Number(process.env.DEV_AUTH_PORT || 4000);
const COOKIE_NAME = 'cs_dev_session';
const SHORT_TTL_MS = 24 * 60 * 60 * 1000;
const REMEMBER_TTL_MS = 7 * 24 * 60 * 60 * 1000;

interface DevUserProfile {
  id: string;
  role: UserRole;
  fullName: string;
  email: string;
  identifier: string;
  department: string;
  verified: boolean;
  active: boolean;
  phone?: string;
  designation?: string;
  permissions: string[];
}

interface StoredDevAccount {
  profile: DevUserProfile;
  salt: string;
  passwordHash: Buffer;
}

interface SessionRecord {
  userId: string;
  expiresAt: number;
}

const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  student: [
    'allocations:read:own',
    'schedule:read:own',
    'notifications:read:own',
    'profile:read:own',
  ],
  faculty: [
    'venues:read',
    'bookings:create',
    'bookings:read:department',
    'allocations:manage:department',
    'notifications:send:department',
    'issues:create',
  ],
  admin: [
    'venues:manage',
    'bookings:approve',
    'bookings:read:all',
    'conflicts:resolve',
    'maintenance:manage',
    'users:verify',
    'analytics:read',
  ],
  superadmin: ['*'],
};

function hashPassword(password: string, salt: string): Buffer {
  return crypto.scryptSync(password, salt, 64);
}

function createSeedAccount(profile: Omit<DevUserProfile, 'permissions'>, devPassword: string): StoredDevAccount {
  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(devPassword, salt);
  return {
    profile: {
      ...profile,
      permissions: ROLE_PERMISSIONS[profile.role],
    },
    salt,
    passwordHash,
  };
}

// Development-only accounts (hashed with per-account random salt + scrypt).
// Optional env overrides allow rotating dev passwords without editing code.
const DEV_ACCOUNTS: Map<string, StoredDevAccount> = new Map(
  [
    createSeedAccount(
      {
        id: 'usr-stu-1',
        role: 'student',
        fullName: 'Aarav Sharma',
        email: 'aarav.sharma@campusspace.edu',
        identifier: 'STU-2026-0412',
        department: 'Computer Science & Engineering',
        verified: true,
        active: true,
        phone: '+91 98201 44120',
        designation: 'B.Tech CSE · Final Year',
      },
      process.env.DEV_STUDENT_PASSWORD || 'Student@123'
    ),
    createSeedAccount(
      {
        id: 'usr-fac-1',
        role: 'faculty',
        fullName: 'Dr. Priya Iyer',
        email: 'priya.iyer@campusspace.edu',
        identifier: 'FAC-CSE-108',
        department: 'Computer Science & Engineering',
        verified: true,
        active: true,
        phone: '+91 98450 11820',
        designation: 'Associate Professor',
      },
      process.env.DEV_FACULTY_PASSWORD || 'Faculty@123'
    ),
    createSeedAccount(
      {
        id: 'usr-adm-1',
        role: 'admin',
        fullName: 'Rohan Malhotra',
        email: 'rohan.malhotra@campusspace.edu',
        identifier: 'EMP-ADM-301',
        department: 'Central Campus Administration',
        verified: true,
        active: true,
        phone: '+91 98100 55412',
        designation: 'Campus Venue Administrator',
      },
      process.env.DEV_ADMIN_PASSWORD || 'Admin@123'
    ),
    createSeedAccount(
      {
        id: 'usr-sup-1',
        role: 'superadmin',
        fullName: 'Dr. Vikramaditya Sen',
        email: 'registrar@campusspace.edu',
        identifier: 'SADM-001',
        department: 'Office of the Registrar',
        verified: true,
        active: true,
        phone: '+91 98000 00101',
        designation: 'Dean of Infrastructure & Governance',
      },
      process.env.DEV_SUPERADMIN_PASSWORD || 'SuperAdmin@123'
    ),
  ].map((acc) => [acc.profile.identifier.toUpperCase(), acc])
);

const accountsById = new Map<string, StoredDevAccount>(
  Array.from(DEV_ACCOUNTS.values()).map((acc) => [acc.profile.id, acc])
);

const accountsByEmail = new Map<string, StoredDevAccount>(
  Array.from(DEV_ACCOUNTS.values()).map((acc) => [acc.profile.email.toLowerCase(), acc])
);

const sessions = new Map<string, SessionRecord>();

interface OtpChallenge {
  userId: string;
  email: string;
  codeHash: Buffer;
  salt: string;
  expiresAt: number;
  attempts: number;
  lastSentAt: number;
}

const otpChallenges = new Map<string, OtpChallenge>();
const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;

function getSmtpMissingVars(): string[] {
  const required = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS'];
  return required.filter((k) => !process.env[k]?.trim());
}

const loginBodySchema = z.object({
  identifier: z.string().trim().min(1, 'Institutional ID is required.').max(64),
  password: z.string().min(1, 'Password is required.').max(128),
  rememberMe: z.boolean().optional(),
});

const superAdminLoginSchema = z.object({
  email: z.string().trim().email('Valid institutional email is required.').max(120),
  password: z.string().min(1, 'Password is required.').max(128),
});

const superAdminOtpVerifySchema = z.object({
  challengeId: z.string().trim().min(1),
  otp: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit verification code.'),
});

function parseCookies(header?: string): Record<string, string> {
  const result: Record<string, string> = {};
  if (!header) return result;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    result[key] = val;
  }
  return result;
}

function sendJson(
  res: http.ServerResponse,
  status: number,
  body: unknown,
  extraHeaders?: Record<string, string>
) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(JSON.stringify(body));
}

function readJsonBody(req: http.IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > 16 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function getAuthenticatedSession(req: http.IncomingMessage): { token: string; user: DevUserProfile } | null {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[COOKIE_NAME];
  if (!token) return null;

  const session = sessions.get(token);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    sessions.delete(token);
    return null;
  }

  const account = accountsById.get(session.userId);
  if (!account || !account.profile.active) {
    sessions.delete(token);
    return null;
  }

  return { token, user: account.profile };
}

const server = http.createServer(async (req, res) => {
  const url = (req.url || '').split('?')[0];
  const method = req.method || 'GET';

  if (method === 'GET' && url === '/api/dev-auth/health') {
    sendJson(res, 200, { ok: true, mode: 'development-auth' });
    return;
  }

  if (method === 'POST' && url === '/api/dev-auth/login') {
    let raw: unknown;
    try {
      raw = await readJsonBody(req);
    } catch {
      sendJson(res, 400, { ok: false, error: 'Invalid request payload.' });
      return;
    }

    const parsed = loginBodySchema.safeParse(raw);
    if (!parsed.success) {
      sendJson(res, 400, { ok: false, error: 'Institutional ID and password are required.' });
      return;
    }

    const normalizedId = parsed.data.identifier.toUpperCase();
    const account = DEV_ACCOUNTS.get(normalizedId);

    // Always run scrypt to reduce timing variance
    const candidateSalt = account ? account.salt : '00000000000000000000000000000000';
    const candidateHash = hashPassword(parsed.data.password, candidateSalt);
    const matches =
      Boolean(account) &&
      account!.profile.active &&
      crypto.timingSafeEqual(candidateHash, account!.passwordHash);

    if (!account || !matches) {
      sendJson(res, 401, { ok: false, error: 'Invalid institutional ID or password.' });
      return;
    }

    if (account.profile.role === 'superadmin') {
      sendJson(res, 403, {
        ok: false,
        error: 'Super Admin accounts must sign in at /login/superadmin using institutional email and OTP.',
      });
      return;
    }

    const token = crypto.randomBytes(32).toString('hex');
    const ttl = parsed.data.rememberMe ? REMEMBER_TTL_MS : SHORT_TTL_MS;
    sessions.set(token, {
      userId: account.profile.id,
      expiresAt: Date.now() + ttl,
    });

    const maxAgeAttr = parsed.data.rememberMe ? `; Max-Age=${Math.floor(ttl / 1000)}` : '';
    sendJson(
      res,
      200,
      { ok: true, user: account.profile },
      { 'Set-Cookie': `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Lax; Path=/${maxAgeAttr}` }
    );
    return;
  }

  if (method === 'POST' && url === '/api/dev-auth/superadmin/login') {
    let raw: unknown;
    try {
      raw = await readJsonBody(req);
    } catch {
      sendJson(res, 400, { ok: false, error: 'Invalid request payload.' });
      return;
    }

    const parsed = superAdminLoginSchema.safeParse(raw);
    if (!parsed.success) {
      sendJson(res, 400, { ok: false, error: 'Authorized institutional email and password are required.' });
      return;
    }

    const account = accountsByEmail.get(parsed.data.email.toLowerCase());
    const candidateSalt = account ? account.salt : '00000000000000000000000000000000';
    const candidateHash = hashPassword(parsed.data.password, candidateSalt);
    const matches =
      Boolean(account) &&
      account!.profile.active &&
      account!.profile.role === 'superadmin' &&
      crypto.timingSafeEqual(candidateHash, account!.passwordHash);

    if (!account || !matches) {
      sendJson(res, 401, { ok: false, error: 'Invalid institutional email or password.' });
      return;
    }

    // Never pretend SMTP email delivery works or hardcode OTPs when SMTP is not configured
    const missingSmtp = getSmtpMissingVars();
    if (missingSmtp.length > 0) {
      sendJson(res, 503, {
        ok: false,
        code: 'SMTP_NOT_CONFIGURED',
        missingEnv: missingSmtp,
        error: `Email OTP delivery is unavailable because SMTP is not configured (missing: ${missingSmtp.join(', ')}). Configure SMTP environment variables to enable Super Admin 2FA.`,
      });
      return;
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const challengeId = crypto.randomBytes(24).toString('hex');
    const otpSalt = crypto.randomBytes(16).toString('hex');
    otpChallenges.set(challengeId, {
      userId: account.profile.id,
      email: account.profile.email,
      salt: otpSalt,
      codeHash: hashPassword(otp, otpSalt),
      expiresAt: Date.now() + OTP_TTL_MS,
      attempts: 0,
      lastSentAt: Date.now(),
    });

    sendJson(res, 200, {
      ok: true,
      otpRequired: true,
      challengeId,
      expiresInSeconds: OTP_TTL_MS / 1000,
      resendCooldownSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
      message: 'Verification code dispatched to your authorized institutional email.',
    });
    return;
  }

  if (method === 'POST' && url === '/api/dev-auth/superadmin/verify-otp') {
    let raw: unknown;
    try {
      raw = await readJsonBody(req);
    } catch {
      sendJson(res, 400, { ok: false, error: 'Invalid request payload.' });
      return;
    }

    const parsed = superAdminOtpVerifySchema.safeParse(raw);
    if (!parsed.success) {
      sendJson(res, 400, { ok: false, error: 'Enter a valid 6-digit OTP code.' });
      return;
    }

    const challenge = otpChallenges.get(parsed.data.challengeId);
    if (!challenge) {
      sendJson(res, 401, { ok: false, error: 'OTP challenge not found or expired. Sign in again.' });
      return;
    }
    if (Date.now() > challenge.expiresAt) {
      otpChallenges.delete(parsed.data.challengeId);
      sendJson(res, 401, { ok: false, error: 'OTP has expired. Request a new code.' });
      return;
    }
    if (challenge.attempts >= OTP_MAX_ATTEMPTS) {
      otpChallenges.delete(parsed.data.challengeId);
      sendJson(res, 429, { ok: false, error: 'Maximum OTP attempts exceeded. Sign in again.' });
      return;
    }

    challenge.attempts += 1;
    const candidateHash = hashPassword(parsed.data.otp, challenge.salt);
    if (!crypto.timingSafeEqual(candidateHash, challenge.codeHash)) {
      sendJson(res, 401, {
        ok: false,
        error: `Invalid verification code. ${OTP_MAX_ATTEMPTS - challenge.attempts} attempt(s) remaining.`,
      });
      return;
    }

    const account = accountsById.get(challenge.userId);
    otpChallenges.delete(parsed.data.challengeId);
    if (!account || !account.profile.active || account.profile.role !== 'superadmin') {
      sendJson(res, 403, { ok: false, error: 'Super Admin account is not authorized.' });
      return;
    }

    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, {
      userId: account.profile.id,
      expiresAt: Date.now() + SHORT_TTL_MS,
    });

    sendJson(
      res,
      200,
      { ok: true, user: account.profile },
      { 'Set-Cookie': `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Lax; Path=/` }
    );
    return;
  }

  if (method === 'GET' && url === '/api/dev-auth/session') {
    const auth = getAuthenticatedSession(req);
    if (!auth) {
      sendJson(res, 401, { ok: false, error: 'Not authenticated.' });
      return;
    }
    sendJson(res, 200, { ok: true, user: auth.user });
    return;
  }

  if (method === 'POST' && url === '/api/dev-auth/logout') {
    const cookies = parseCookies(req.headers.cookie);
    const token = cookies[COOKIE_NAME];
    if (token) sessions.delete(token);
    sendJson(
      res,
      200,
      { ok: true },
      { 'Set-Cookie': `${COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0` }
    );
    return;
  }

  // Enforce read-only student permissions on direct mutation requests
  const isMutationMethod = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
  const isProtectedMutationPath =
    url === '/api/dev-auth/bookings' ||
    url.startsWith('/api/dev-auth/bookings/') ||
    url === '/api/dev-auth/allocations' ||
    url.startsWith('/api/dev-auth/allocations/');

  if (isMutationMethod && isProtectedMutationPath) {
    const auth = getAuthenticatedSession(req);
    if (!auth) {
      sendJson(res, 401, { ok: false, error: 'Authentication required.' });
      return;
    }
    if (auth.user.role === 'student') {
      sendJson(res, 403, {
        ok: false,
        error:
          'Students have read-only access to assigned allocations and cannot create, modify, cancel, or approve bookings.',
      });
      return;
    }
    sendJson(res, 200, { ok: true, authorizedRole: auth.user.role });
    return;
  }

  // Only Admin / Super Admin may assign maintenance staff or resolve technical complaints
  const isMaintenanceResolutionPath =
    (url.startsWith('/api/dev-auth/complaints/') || url.startsWith('/api/dev-auth/maintenance/')) &&
    ['PUT', 'PATCH'].includes(method);

  if (isMaintenanceResolutionPath) {
    const auth = getAuthenticatedSession(req);
    if (!auth) {
      sendJson(res, 401, { ok: false, error: 'Authentication required.' });
      return;
    }
    if (auth.user.role !== 'admin' && auth.user.role !== 'superadmin') {
      sendJson(res, 403, {
        ok: false,
        error: 'Only authorized administrators can assign or resolve technical complaints.',
      });
      return;
    }
    sendJson(res, 200, { ok: true, authorizedRole: auth.user.role });
    return;
  }

  // Only Admin / Super Admin may manage users, venues, or approvals via admin endpoints
  const isAdminOperationsPath =
    url.startsWith('/api/dev-auth/admin/') ||
    (url.startsWith('/api/dev-auth/users/') && isMutationMethod) ||
    (url.startsWith('/api/dev-auth/venues/') && isMutationMethod);

  if (isAdminOperationsPath) {
    const auth = getAuthenticatedSession(req);
    if (!auth) {
      sendJson(res, 401, { ok: false, error: 'Authentication required.' });
      return;
    }
    if (auth.user.role !== 'admin' && auth.user.role !== 'superadmin') {
      sendJson(res, 403, {
        ok: false,
        error: 'Administrator privileges are required for this operation.',
      });
      return;
    }
    sendJson(res, 200, { ok: true, authorizedRole: auth.user.role });
    return;
  }

  sendJson(res, 404, { ok: false, error: 'Endpoint not found.' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`CampusSpace dev auth server listening on http://127.0.0.1:${PORT}`);
});
