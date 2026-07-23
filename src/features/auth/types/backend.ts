import { UserRole, AccountStatus, OtpPurpose } from './auth';

// Database Table Types corresponding to Supabase Schema
export interface ProfileRow {
  id: string;
  email: string;
  phone: string;
  full_name: string;
  role: UserRole;
  account_status: AccountStatus;
  is_email_verified: boolean;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface ShopRow {
  id: string; // FK to ProfileRow
  business_name: string;
  business_location: string;
  contact_person?: string;
  tax_id?: string;
  created_at: string;
  updated_at: string;
}

export interface RiderRow {
  id: string; // FK to ProfileRow
  vehicle: string;
  plate_number: string;
  national_id: string;
  emergency_contact: string;
  payment_model: 'COMMISSION' | 'SALARY';
  commission_rate: number;
  base_salary: number;
  is_on_duty: boolean;
  cash_pouch_balance: number;
  wallet_balance: number;
  created_at: string;
  updated_at: string;
}

export interface DispatcherRow {
  id: string; // FK to ProfileRow
  staff_number: string;
  position: string;
  department: string;
  created_at: string;
  updated_at: string;
}

export interface OtpCodeRow {
  id: string;
  email: string;
  phone?: string;
  code: string;
  purpose: OtpPurpose;
  expires_at: string;
  is_used: boolean;
  attempts: number;
  created_at: string;
  updated_at: string;
}

export interface UserSessionRow {
  id: string;
  user_id: string;
  ip_address?: string;
  user_agent?: string;
  last_active_at: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuditLogRow {
  id: string;
  user_id?: string;
  action: string;
  entity_type: string;
  entity_id?: string;
  details: Record<string, any>;
  ip_address?: string;
  created_at: string;
}

export interface NotificationTokenRow {
  id: string;
  user_id: string;
  fcm_token: string;
  device_type: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserPreferenceRow {
  id: string;
  push_enabled: boolean;
  email_enabled: boolean;
  sms_enabled: boolean;
  theme: string;
  language: string;
  created_at: string;
  updated_at: string;
}

export interface EmailLogRow {
  id: string;
  recipient_email: string;
  subject: string;
  template_name: string;
  status: 'PENDING' | 'DELIVERED' | 'READ' | 'FAILED';
  error_message?: string;
  smtp_provider: string;
  created_at: string;
  updated_at: string;
}

// Edge Function Payload & Standard API Response Contract
export interface EdgeApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T | null;
  error?: string | null;
  statusCode: number;
}
