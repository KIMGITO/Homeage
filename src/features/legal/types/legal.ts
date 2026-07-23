export interface TermsAcceptanceRecord {
  userId: string;
  termsVersion: string;
  acceptedAt: string;
  deviceInfo: string;
  ipAddress?: string;
  hasAccepted: boolean;
}

export const CURRENT_TERMS_VERSION = 'v1.0.0';
