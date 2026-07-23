import { OtpSession, OtpPurpose } from '../../features/auth/types/auth';
import { EmailService } from './EmailService';

interface StoredOtpSession {
  email: string;
  code: string;
  purpose: OtpPurpose;
  expiresAt: number;
  attempts: number;
}

export class OTPService {
  private static sessions: Map<string, StoredOtpSession> = new Map();

  /**
   * Generate a 6-digit OTP and store session
   */
  static async generateOtp(email: string, purpose: OtpPurpose = 'REGISTRATION'): Promise<{ code: string; expiresAt: string }> {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresMs = Date.now() + 10 * 60 * 1000;
    const expiresAt = new Date(expiresMs).toISOString();

    const session: StoredOtpSession = {
      email,
      code,
      purpose,
      expiresAt: expiresMs,
      attempts: 0,
    };

    this.sessions.set(`${email}:${purpose}`, session);

    // Send via EmailService
    if (purpose === 'REGISTRATION') {
      await EmailService.sendTemplateEmail(email, 'registrationOtp', { otpCode: code });
    } else if (purpose === 'FORGOT_PASSWORD') {
      await EmailService.sendTemplateEmail(email, 'forgotPassword', { otpCode: code });
    }

    return { code, expiresAt };
  }

  /**
   * Verify provided code against active OTP session
   */
  static async verifyOtp(email: string, code: string, purpose: OtpPurpose = 'REGISTRATION'): Promise<{ isValid: boolean; reason?: string }> {
    const key = `${email}:${purpose}`;
    const session = this.sessions.get(key);

    if (!session) {
      return { isValid: false, reason: 'No active OTP verification session found. Please request a new code.' };
    }

    if (session.expiresAt < Date.now()) {
      this.sessions.delete(key);
      return { isValid: false, reason: 'OTP code has expired. Please request a new code.' };
    }

    if (session.attempts >= 5) {
      this.sessions.delete(key);
      return { isValid: false, reason: 'Too many invalid attempts. Please request a new OTP code.' };
    }

    if (session.code !== code) {
      session.attempts += 1;
      return { isValid: false, reason: 'Invalid OTP verification code.' };
    }

    // Successfully verified -> clean up session
    this.sessions.delete(key);
    return { isValid: true };
  }

  /**
   * Manually invalidate active OTP session
   */
  static expireOtp(email: string, purpose: OtpPurpose): void {
    this.sessions.delete(`${email}:${purpose}`);
  }
}
