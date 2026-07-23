import { z } from 'zod';

// ====================================================================
// HOMAGE LOGISTICS - ZOD VALIDATION SCHEMAS (4-DIGIT PIN AUTHENTICATION)
// ====================================================================

// 1. Primitive Atom Schemas
export const emailSchema = z
  .string()
  .min(1, { message: 'Email address is required' })
  .email({ message: 'Please enter a valid email address (e.g., user@homage.co.ke)' });

export const pinSchema = z
  .string()
  .length(4, { message: 'PIN must be exactly 4 numeric digits' })
  .regex(/^[0-9]{4}$/, { message: 'PIN must contain digits only' });

// Retain passwordSchema as alias to pinSchema for backwards compatibility
export const passwordSchema = pinSchema;

export const phoneSchema = z
  .string()
  .min(10, { message: 'Phone number must be at least 10 digits' })
  .regex(/^\+?[0-9]{10,15}$/, { message: 'Phone number must be valid international format e.g. +254700000000' });

export const otpCodeSchema = z
  .string()
  .length(6, { message: 'OTP verification code must be exactly 6 digits' })
  .regex(/^[0-9]+$/, { message: 'OTP code must contain numeric digits only' });

// 2. Auth Operation Schemas
export const loginSchema = z.object({
  email: emailSchema,
  pin: pinSchema,
  // Accept 'password' as fallback field name for pin
  password: z.string().optional(),
}).transform((data) => ({
  email: data.email,
  pin: data.pin || data.password || '',
  password: data.pin || data.password || '',
}));

export const sendOtpSchema = z.object({
  email: emailSchema,
  phone: phoneSchema.optional(),
  purpose: z.enum(['REGISTRATION', 'PASSWORD_RESET', 'MFA', 'PHONE_VERIFICATION']),
});

export const verifyOtpSchema = z.object({
  email: emailSchema,
  code: otpCodeSchema,
  purpose: z.enum(['REGISTRATION', 'PASSWORD_RESET', 'MFA', 'PHONE_VERIFICATION']),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    email: emailSchema,
    code: otpCodeSchema,
    newPin: pinSchema,
    confirmPin: z.string(),
  })
  .refine((data) => data.newPin === data.confirmPin, {
    message: '4-digit PINs do not match',
    path: ['confirmPin'],
  });

// 3. Role-Based Registration Schemas
export const registerShopSchema = z.object({
  fullName: z.string().min(2, { message: 'Full name is required' }),
  email: emailSchema,
  phone: phoneSchema,
  pin: pinSchema,
  businessName: z.string().min(2, { message: 'Business name is required' }),
  businessLocation: z.string().min(3, { message: 'Business location is required' }),
  contactPerson: z.string().optional(),
});

export const registerRiderSchema = z.object({
  fullName: z.string().min(2, { message: 'Full name is required' }),
  email: emailSchema,
  phone: phoneSchema,
  pin: pinSchema,
  vehicle: z.string().min(2, { message: 'Vehicle type is required (e.g. TVS Motorbike, Ace Honda)' }),
  plateNumber: z
    .string()
    .min(5, { message: 'License plate number is required' })
    .transform((val) => val.toUpperCase().trim()),
  nationalId: z.string().min(6, { message: 'National ID number is required' }),
  emergencyContact: phoneSchema,
  paymentModel: z.enum(['COMMISSION', 'SALARY']).default('COMMISSION'),
  commissionRate: z.number().min(0).max(100).default(20),
  baseSalary: z.number().min(0).default(0),
});

export const createDispatcherSchema = z.object({
  fullName: z.string().min(2, { message: 'Full name is required' }),
  email: emailSchema,
  phone: phoneSchema,
  position: z.string().min(2, { message: 'Position title is required' }).default('Senior Dispatcher'),
  department: z.string().default('Central Logistics Control'),
});

// 4. Profile Update Schema
export const updateProfileSchema = z.object({
  fullName: z.string().min(2).optional(),
  phone: phoneSchema.optional(),
  avatarUrl: z.string().url().optional(),
  businessName: z.string().min(2).optional(),
  businessLocation: z.string().min(3).optional(),
  vehicle: z.string().optional(),
  plateNumber: z.string().optional(),
  emergencyContact: phoneSchema.optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SendOtpInput = z.infer<typeof sendOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type RegisterShopInput = z.infer<typeof registerShopSchema>;
export type RegisterRiderInput = z.infer<typeof registerRiderSchema>;
export type CreateDispatcherInput = z.infer<typeof createDispatcherSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
