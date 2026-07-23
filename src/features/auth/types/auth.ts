import { Role } from '../../../types';

export type UserRole = Role;

export type AccountStatus = 'PENDING_VERIFICATION' | 'APPROVED' | 'REJECTED' | 'ACTIVE' | 'SUSPENDED';

export type AuthScreen =
  | 'LOGIN'
  | 'ROLE_SELECTION'
  | 'REGISTER_ROLE'
  | 'REGISTER_FORM'
  | 'REGISTER'
  | 'OTP_VERIFY'
  | 'OTP_VERIFICATION'
  | 'FORGOT_PASSWORD'
  | 'RESET_PASSWORD'
  | 'PROFILE_EDIT';

export type OtpPurpose = 'REGISTRATION' | 'FORGOT_PASSWORD' | 'PASSWORD_RESET' | 'MFA' | 'PHONE_VERIFICATION';

export interface UserProfile {
  id: string;
  homageId: string;
  email: string;
  fullName: string;
  phone: string;
  role: Role;
  avatarUrl?: string;
  accountStatus: AccountStatus;
  isEmailVerified: boolean;
  createdAt: string;
  lastLoginAt?: string;

  // Shop Role Specifics
  businessName?: string;
  businessLocation?: string;
  contactPerson?: string;

  // Rider Role Specifics
  nationalId?: string;
  vehicle?: string;
  plateNumber?: string;
  emergencyContact?: string;
  paymentModel?: 'COMMISSION' | 'SALARY';
  commissionRate?: number;
  baseSalary?: number;

  // Dispatcher Role Specifics
  staffNumber?: string;
  position?: string;
}

export interface OtpSession {
  email: string;
  code: string;
  purpose: OtpPurpose;
  expiresAt: number;
  resendAvailableAt: number;
  tempRegistrationData?: Partial<UserProfile> & { password?: string; pin?: string };
}
