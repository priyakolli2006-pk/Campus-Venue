import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AUTH_MESSAGES, AUTH_LOADING_MESSAGES, mapFirebaseAuthError } from '../config/authMessages';
import { Errors, toHttpsError } from '../shared/errors/AppError';
import { ok, fail } from '../shared/utils/response';
import {
  daysBetween,
  isValidIsoDate,
  isValidTime24,
  isWeekend,
  timesOverlap,
} from '../shared/utils/time';
import { csvCell, normalizeCode, normalizeEmail } from '../shared/utils/sanitize';
import { registerUserSchema } from '../modules/auth/auth.validators';
import { createBookingSchema } from '../modules/bookings/bookings.validators';
import { createMaintenanceTicketSchema } from '../modules/infrastructure/infrastructure.validators';
import { isValidRole } from '../middleware/auth';

describe('Authentication Messages & Error Mapping', () => {
  it('contains all 12 exact required authentication messages', () => {
    assert.equal(AUTH_MESSAGES.LOGIN_SUCCESS, '✅ Login successful! Welcome back.');
    assert.equal(AUTH_MESSAGES.WRONG_PASSWORD, '❌ Incorrect password. Please try again.');
    assert.equal(AUTH_MESSAGES.USER_NOT_FOUND, '❌ No account found with this email.');
    assert.equal(AUTH_MESSAGES.EMPTY_EMAIL, '⚠️ Please enter your email address.');
    assert.equal(AUTH_MESSAGES.EMPTY_PASSWORD, '⚠️ Please enter your password.');
    assert.equal(AUTH_MESSAGES.INVALID_EMAIL, '⚠️ Please enter a valid email address.');
    assert.equal(AUTH_MESSAGES.REGISTER_SUCCESS, '✅ Account created successfully!');
    assert.equal(AUTH_MESSAGES.EMAIL_ALREADY_EXISTS, '❌ This email is already registered.');
    assert.equal(AUTH_MESSAGES.PASSWORD_TOO_SHORT, '⚠️ Password must contain at least 8 characters.');
    assert.equal(AUTH_MESSAGES.PASSWORD_MISMATCH, '❌ Passwords do not match.');
    assert.equal(AUTH_MESSAGES.LOGOUT_SUCCESS, '✅ You have logged out successfully.');
    assert.equal(AUTH_MESSAGES.SESSION_EXPIRED, '⚠️ Your session has expired. Please log in again.');
  });

  it('contains exact loading messages', () => {
    assert.equal(AUTH_LOADING_MESSAGES.SIGNING_IN, 'Signing in...');
    assert.equal(AUTH_LOADING_MESSAGES.CREATING_ACCOUNT, 'Creating your account...');
    assert.equal(AUTH_LOADING_MESSAGES.LOGGING_OUT, 'Logging out...');
  });

  it('maps Firebase Auth error codes safely without exposing raw errors', () => {
    assert.equal(mapFirebaseAuthError('auth/wrong-password').message, AUTH_MESSAGES.WRONG_PASSWORD);
    assert.equal(mapFirebaseAuthError('auth/user-not-found').message, AUTH_MESSAGES.USER_NOT_FOUND);
    assert.equal(mapFirebaseAuthError('auth/invalid-email').message, AUTH_MESSAGES.INVALID_EMAIL);
    assert.equal(
      mapFirebaseAuthError('auth/email-already-in-use').message,
      AUTH_MESSAGES.EMAIL_ALREADY_EXISTS
    );
    assert.equal(
      mapFirebaseAuthError('auth/id-token-expired').message,
      AUTH_MESSAGES.SESSION_EXPIRED
    );
    assert.equal(
      mapFirebaseAuthError('auth/some-internal-unknown').message,
      AUTH_MESSAGES.UNKNOWN_ERROR
    );
  });
});

describe('Auth & Registration Validators', () => {
  it('validates empty email, invalid email, short password, and password mismatch', () => {
    const emptyEmail = registerUserSchema.safeParse({
      fullName: 'Test User',
      email: '',
      password: 'password123',
      confirmPassword: 'password123',
      identifier: 'STU-001',
      department: 'CSE',
    });
    assert.equal(emptyEmail.success, false);
    if (!emptyEmail.success) {
      assert.equal(emptyEmail.error.issues[0].message, AUTH_MESSAGES.EMPTY_EMAIL);
    }

    const badEmail = registerUserSchema.safeParse({
      fullName: 'Test User',
      email: 'not-an-email',
      password: 'password123',
      confirmPassword: 'password123',
      identifier: 'STU-001',
      department: 'CSE',
    });
    assert.equal(badEmail.success, false);
    if (!badEmail.success) {
      assert.equal(badEmail.error.issues[0].message, AUTH_MESSAGES.INVALID_EMAIL);
    }

    const shortPw = registerUserSchema.safeParse({
      fullName: 'Test User',
      email: 'user@campusspace.edu',
      password: '123',
      confirmPassword: '123',
      identifier: 'STU-001',
      department: 'CSE',
    });
    assert.equal(shortPw.success, false);
    if (!shortPw.success) {
      assert.equal(shortPw.error.issues[0].message, AUTH_MESSAGES.PASSWORD_TOO_SHORT);
    }

    const mismatch = registerUserSchema.safeParse({
      fullName: 'Test User',
      email: 'user@campusspace.edu',
      password: 'password123',
      confirmPassword: 'password456',
      identifier: 'STU-001',
      department: 'CSE',
    });
    assert.equal(mismatch.success, false);
    if (!mismatch.success) {
      assert.equal(mismatch.error.issues[0].message, AUTH_MESSAGES.PASSWORD_MISMATCH);
    }
  });

  it('recognizes only valid roles', () => {
    assert.equal(isValidRole('student'), true);
    assert.equal(isValidRole('faculty'), true);
    assert.equal(isValidRole('admin'), true);
    assert.equal(isValidRole('superadmin'), true);
    assert.equal(isValidRole('owner'), false);
    assert.equal(isValidRole(null), false);
  });
});

describe('Booking Time & Conflict Engine', () => {
  it('detects overlapping slots accurately and permits adjacent slots', () => {
    assert.equal(timesOverlap('10:00', '12:00', '11:00', '13:00'), true);
    assert.equal(timesOverlap('10:00', '12:00', '09:00', '10:30'), true);
    assert.equal(timesOverlap('10:00', '12:00', '10:00', '12:00'), true);
    assert.equal(timesOverlap('10:00', '12:00', '12:00', '14:00'), false);
    assert.equal(timesOverlap('08:00', '09:30', '10:00', '11:00'), false);
  });

  it('validates ISO dates, 24-hour times, weekends, and day offsets', () => {
    assert.equal(isValidIsoDate('2026-12-21'), true);
    assert.equal(isValidIsoDate('2026-02-30'), false);
    assert.equal(isValidIsoDate('21-12-2026'), false);
    assert.equal(isValidTime24('09:30'), true);
    assert.equal(isValidTime24('23:59'), true);
    assert.equal(isValidTime24('24:00'), false);
    assert.equal(isWeekend('2026-12-20'), true); // Sunday
    assert.equal(isWeekend('2026-12-21'), false); // Monday
    assert.equal(daysBetween('2026-12-20', '2026-12-25'), 5);
  });

  it('validates booking and maintenance payloads', () => {
    const validBooking = createBookingSchema.safeParse({
      venueId: 'ven-sem-a',
      eventName: 'AI Summit',
      eventType: 'Seminar / Conclave',
      department: 'Computer Science & Engineering',
      date: '2026-12-28',
      startTime: '10:00',
      endTime: '12:00',
      expectedParticipants: 80,
      purpose: 'Annual department summit for final year students.',
      requiredEquipment: ['4K Laser Projector'],
    });
    assert.equal(validBooking.success, true);

    const validTicket = createMaintenanceTicketSchema.safeParse({
      venueId: 'ven-sem-a',
      category: 'Projector and Display',
      equipmentName: 'Laser Projector',
      issueTitle: 'Lamp flickering intermittently',
      priority: 'Critical',
    });
    assert.equal(validTicket.success, true);
  });
});

describe('Error Envelope & Utilities', () => {
  it('formats structured success and failure responses without stack traces', () => {
    assert.deepEqual(ok({ count: 3 }, 'Loaded'), {
      success: true,
      data: { count: 3 },
      message: 'Loaded',
    });
    assert.deepEqual(fail('BOOKING_CONFLICT', 'Slot taken.'), {
      success: false,
      code: 'BOOKING_CONFLICT',
      message: 'Slot taken.',
    });

    const httpsConflict = toHttpsError(Errors.bookingConflict());
    assert.equal(httpsConflict.code, 'failed-precondition');
    assert.deepEqual(httpsConflict.details, {
      success: false,
      message: 'This venue is already booked for the selected time.',
      code: 'BOOKING_CONFLICT',
    });

    const hiddenInternal = toHttpsError(new Error('sensitive DB secret leaked'));
    assert.equal(hiddenInternal.code, 'internal');
    assert.equal(hiddenInternal.message.includes('secret'), false);
  });

  it('normalizes emails, codes, and CSV cells safely', () => {
    assert.equal(normalizeEmail('  User@CampusSpace.EDU '), 'user@campusspace.edu');
    assert.equal(normalizeCode('  stu-2026-01 '), 'STU-2026-01');
    assert.equal(csvCell('Event "A"'), '"Event ""A"""');
  });
});
