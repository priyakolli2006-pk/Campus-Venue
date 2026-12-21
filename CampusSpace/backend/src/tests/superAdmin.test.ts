import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_SUPER_ADMIN_DEFAULTS,
  SUPER_ADMIN_PERMISSIONS,
  SUPER_ADMIN_ROLE_PERMISSION_DOC,
} from '../config/permissions';
import {
  generateStrongTemporaryPassword,
  verifySetupSecret,
} from '../modules/auth/superAdmin.service';
import {
  firstLoginPasswordChangeSchema,
  resolveIdentifierSchema,
} from '../modules/auth/auth.validators';
import { isSuperAdminRole, normalizeRole } from '../middleware/auth';
import { AUTH_MESSAGES } from '../config/authMessages';

describe('Initial Super Admin Provisioning & Security', () => {
  it('defines exact initial Super Admin identity metadata', () => {
    assert.equal(INITIAL_SUPER_ADMIN_DEFAULTS.FULL_NAME, 'CampusSpace Super Admin');
    assert.equal(INITIAL_SUPER_ADMIN_DEFAULTS.EMAIL, 'admin@campusspace.local');
    assert.equal(INITIAL_SUPER_ADMIN_DEFAULTS.LOGIN_ID, 'SUPERADMIN001');
    assert.equal(INITIAL_SUPER_ADMIN_DEFAULTS.ROLE_DISPLAY, 'SUPER_ADMIN');
    assert.equal(INITIAL_SUPER_ADMIN_DEFAULTS.ROLE_CLAIM, 'superadmin');
    assert.equal(INITIAL_SUPER_ADMIN_DEFAULTS.ACCOUNT_STATUS, 'ACTIVE');
    assert.equal(INITIAL_SUPER_ADMIN_DEFAULTS.DEPARTMENT, 'Administration');
  });

  it('grants all 20 required platform-wide Super Admin permissions', () => {
    assert.equal(SUPER_ADMIN_PERMISSIONS.length, 20);
    assert.equal(SUPER_ADMIN_ROLE_PERMISSION_DOC.canOverrideBookings, true);
    assert.equal(SUPER_ADMIN_ROLE_PERMISSION_DOC.canManageAdmins, true);
    assert.equal(SUPER_ADMIN_ROLE_PERMISSION_DOC.canConfigureSystem, true);
    assert.ok(SUPER_ADMIN_PERMISSIONS.includes('audit_logs'));
    assert.ok(SUPER_ADMIN_PERMISSIONS.includes('backup_management'));
    assert.ok(SUPER_ADMIN_PERMISSIONS.includes('security_management'));
    assert.ok(SUPER_ADMIN_PERMISSIONS.includes('infrastructure_recovery'));
    assert.ok(SUPER_ADMIN_PERMISSIONS.includes('role_and_permission_management'));
  });

  it('generates unique, strong temporary passwords dynamically', () => {
    const p1 = generateStrongTemporaryPassword(20);
    const p2 = generateStrongTemporaryPassword(20);
    assert.notEqual(p1, p2);
    assert.ok(p1.length >= 20);
    assert.match(p1, /[A-Z]/);
    assert.match(p1, /[a-z]/);
    assert.match(p1, /\d/);
    assert.match(p1, /[!@#$%^&*\-_+=]/);
  });

  it('verifies setup secret securely using constant-time comparison', () => {
    const prev = process.env.INITIAL_SETUP_SECRET;
    try {
      delete process.env.INITIAL_SETUP_SECRET;
      assert.equal(verifySetupSecret('anything'), false);

      process.env.INITIAL_SETUP_SECRET = 'SuperSecretSetupToken!2026';
      assert.equal(verifySetupSecret('wrong'), false);
      assert.equal(verifySetupSecret('SuperSecretSetupToken!2027'), false);
      assert.equal(verifySetupSecret(''), false);
      assert.equal(verifySetupSecret('SuperSecretSetupToken!2026'), true);
    } finally {
      if (prev === undefined) delete process.env.INITIAL_SETUP_SECRET;
      else process.env.INITIAL_SETUP_SECRET = prev;
    }
  });

  it('normalizes both superadmin and SUPER_ADMIN roles consistently', () => {
    assert.equal(normalizeRole('SUPER_ADMIN'), 'superadmin');
    assert.equal(normalizeRole('superadmin'), 'superadmin');
    assert.equal(isSuperAdminRole('SUPER_ADMIN'), true);
    assert.equal(isSuperAdminRole('superadmin'), true);
    assert.equal(isSuperAdminRole('admin'), false);
    assert.equal(isSuperAdminRole('student'), false);
  });

  it('supports Login ID lookup without requiring role from client', () => {
    const parsed = resolveIdentifierSchema.safeParse({ identifier: 'SUPERADMIN001' });
    assert.equal(parsed.success, true);
  });

  it('enforces strong password rules on first-login password change', () => {
    const short = firstLoginPasswordChangeSchema.safeParse({
      newPassword: 'Ab1',
      confirmPassword: 'Ab1',
    });
    assert.equal(short.success, false);
    if (!short.success) {
      assert.equal(short.error.issues[0].message, AUTH_MESSAGES.PASSWORD_TOO_SHORT);
    }

    const mismatch = firstLoginPasswordChangeSchema.safeParse({
      newPassword: 'StrongPassword123',
      confirmPassword: 'OtherPassword123',
    });
    assert.equal(mismatch.success, false);
    if (!mismatch.success) {
      assert.equal(mismatch.error.issues[0].message, AUTH_MESSAGES.PASSWORD_MISMATCH);
    }

    const noNumber = firstLoginPasswordChangeSchema.safeParse({
      newPassword: 'OnlyLettersPassword',
      confirmPassword: 'OnlyLettersPassword',
    });
    assert.equal(noNumber.success, false);

    const valid = firstLoginPasswordChangeSchema.safeParse({
      newPassword: 'CampusAdmin#2026',
      confirmPassword: 'CampusAdmin#2026',
    });
    assert.equal(valid.success, true);
  });
});
