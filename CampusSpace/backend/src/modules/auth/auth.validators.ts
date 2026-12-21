import { z } from 'zod';
import { AUTH_MESSAGES } from '../../config/authMessages';
import {
  emailSchema,
  passwordSchema,
  safeImageUrlSchema,
  userRoleSchema,
} from '../../shared/validators/schemas';

export const registerUserSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(120),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string({ required_error: AUTH_MESSAGES.PASSWORD_MISMATCH }),
    role: z.string().trim().toLowerCase().default('student'),
    identifier: z.string().trim().min(2, 'Institutional ID is required.').max(64),
    department: z.string().trim().min(2, 'Department is required.').max(120),
    phone: z.string().trim().max(30).optional(),
    designation: z.string().trim().max(120).optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: AUTH_MESSAGES.PASSWORD_MISMATCH,
    path: ['confirmPassword'],
  });

export const resolveIdentifierSchema = z.object({
<<<<<<< Updated upstream
  identifier: z.string().trim().min(2, 'Login ID is required.').max(64),
  role: userRoleSchema.optional(),
});

export const firstLoginPasswordChangeSchema = z
  .object({
    newPassword: passwordSchema
      .refine((v) => /[A-Za-z]/.test(v), 'Password must contain at least one letter.')
      .refine((v) => /\d/.test(v), 'Password must contain at least one number.'),
    confirmPassword: z.string({ required_error: AUTH_MESSAGES.PASSWORD_MISMATCH }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: AUTH_MESSAGES.PASSWORD_MISMATCH,
    path: ['confirmPassword'],
  });

export const provisionSuperAdminSchema = z.object({
  setupSecret: z.string().min(1, 'Setup secret is required.'),
=======
  identifier: z.string().trim().min(2, 'Institutional ID is required.').max(64),
  role: userRoleSchema.optional(),
>>>>>>> Stashed changes
});

export const updateMyProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(30).optional(),
  designation: z.string().trim().max(120).optional(),
  photoUrl: safeImageUrlSchema.optional(),
});

export const requestPasswordResetSchema = z.object({
  email: emailSchema,
  identifier: z.string().trim().max(64).optional(),
});
