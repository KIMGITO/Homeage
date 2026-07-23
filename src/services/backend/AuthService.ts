import { supabase } from '../supabaseClient';
import { loginSchema, sendOtpSchema, verifyOtpSchema, forgotPasswordSchema, resetPasswordSchema } from '../../features/auth/validation/authSchemas';
import { UserProfile, OtpPurpose } from '../../features/auth/types/auth';

export interface AuthResponse<T = any> {
  success: boolean;
  message: string;
  data: T | null;
  error?: string;
  statusCode: number;
}

export class AuthService {
  /**
   * Log in user with email & password via Supabase Auth
   */
  static async login(email: string, pass: string): Promise<AuthResponse<UserProfile>> {
    const validated = loginSchema.safeParse({ email, password: pass });
    if (!validated.success) {
      return {
        success: false,
        message: 'Validation failed',
        data: null,
        error: validated.error.issues[0].message,
        statusCode: 400,
      };
    }

    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: validated.data.email,
        password: validated.data.password,
      });

      if (authError) {
        return {
          success: false,
          message: authError.message,
          data: null,
          error: authError.message,
          statusCode: 401,
        };
      }

      if (!authData.user) {
        return {
          success: false,
          message: 'User authentication failed',
          data: null,
          error: 'User not found',
          statusCode: 404,
        };
      }

      // Fetch user profile from public.profiles table
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (profileError || !profile) {
        // Fallback user profile constructed from auth user metadata if database row isn't created yet
        const userMeta = authData.user.user_metadata || {};
        const fallbackProfile: UserProfile = {
          id: authData.user.id,
          homageId: userMeta.homageId || 'DIS-000001',
          email: authData.user.email || validated.data.email,
          fullName: userMeta.fullName || 'User',
          phone: userMeta.phone || '+254700000000',
          role: userMeta.role || 'SHOP',
          accountStatus: userMeta.accountStatus || 'ACTIVE',
          isEmailVerified: authData.user.email_confirmed_at != null,
          createdAt: authData.user.created_at,
        };
        return {
          success: true,
          message: 'Logged in successfully',
          data: fallbackProfile,
          statusCode: 200,
        };
      }

      return {
        success: true,
        message: 'Logged in successfully',
        data: {
          id: profile.id,
          homageId: profile.homage_id || 'HOM-000001',
          email: profile.email,
          fullName: profile.full_name,
          phone: profile.phone,
          role: profile.role,
          accountStatus: profile.account_status,
          isEmailVerified: profile.is_email_verified,
          createdAt: profile.created_at,
        },
        statusCode: 200,
      };
    } catch (e: any) {
      return {
        success: false,
        message: 'Login failed',
        data: null,
        error: e.message || 'Network error',
        statusCode: 500,
      };
    }
  }

  /**
   * Request an OTP authorization code for signup or reset via Edge Function
   */
  static async requestOtp(email: string, phone?: string, purpose: OtpPurpose = 'REGISTRATION'): Promise<AuthResponse<{ email: string; purpose: string }>> {
    const validated = sendOtpSchema.safeParse({ email, phone, purpose });
    if (!validated.success) {
      return {
        success: false,
        message: 'Validation failed',
        data: null,
        error: validated.error.issues[0].message,
        statusCode: 400,
      };
    }

    try {
      const { data, error } = await supabase.functions.invoke('send-auth-otp', {
        body: { email: validated.data.email, phone, purpose: validated.data.purpose },
      });

      if (error) {
        return {
          success: false,
          message: 'Failed to send OTP code',
          data: null,
          error: error.message,
          statusCode: 500,
        };
      }

      return {
        success: true,
        message: data?.message || `OTP code sent to ${email}`,
        data: { email: validated.data.email, purpose: validated.data.purpose },
        statusCode: 200,
      };
    } catch (e: any) {
      return {
        success: false,
        message: 'Failed to send OTP',
        data: null,
        error: e.message,
        statusCode: 500,
      };
    }
  }

  /**
   * Verify an OTP authorization code via Edge Function
   */
  static async verifyOtp(email: string, code: string, purpose: OtpPurpose = 'REGISTRATION'): Promise<AuthResponse<{ verified: boolean }>> {
    const validated = verifyOtpSchema.safeParse({ email, code, purpose });
    if (!validated.success) {
      return {
        success: false,
        message: 'Validation failed',
        data: null,
        error: validated.error.issues[0].message,
        statusCode: 400,
      };
    }

    try {
      const { data, error } = await supabase.functions.invoke('verify-auth-otp', {
        body: { email: validated.data.email, code: validated.data.code, purpose: validated.data.purpose },
      });

      if (error) {
        return {
          success: false,
          message: 'Invalid OTP verification code',
          data: null,
          error: error.message,
          statusCode: 400,
        };
      }

      return {
        success: true,
        message: 'OTP code verified successfully',
        data: { verified: data?.verified ?? true },
        statusCode: 200,
      };
    } catch (e: any) {
      return {
        success: false,
        message: 'Verification failed',
        data: null,
        error: e.message,
        statusCode: 500,
      };
    }
  }

  /**
   * Forgot password flow - send reset OTP via Edge Function
   */
  static async forgotPassword(email: string): Promise<AuthResponse<{ email: string }>> {
    const res = await this.requestOtp(email, undefined, 'PASSWORD_RESET');
    return {
      ...res,
      data: res.data ? { email: res.data.email } : null,
    };
  }

  /**
   * Reset password with valid code via Edge Function
   */
  static async resetPassword(email: string, code: string, newPassword: string, confirmPassword: string): Promise<AuthResponse<{ email: string }>> {
    const validated = resetPasswordSchema.safeParse({ email, code, newPin: newPassword, confirmPin: confirmPassword });
    if (!validated.success) {
      return {
        success: false,
        message: 'Validation failed',
        data: null,
        error: validated.error.issues[0].message,
        statusCode: 400,
      };
    }

    try {
      const { data, error } = await supabase.functions.invoke('reset-password', {
        body: {
          email: validated.data.email,
          code: validated.data.code,
          newPassword: validated.data.newPin,
        },
      });

      if (error) {
        return {
          success: false,
          message: 'Password reset failed',
          data: null,
          error: error.message,
          statusCode: 400,
        };
      }

      return {
        success: true,
        message: 'Password successfully updated',
        data: { email: validated.data.email },
        statusCode: 200,
      };
    } catch (e: any) {
      return {
        success: false,
        message: 'Password reset error',
        data: null,
        error: e.message,
        statusCode: 500,
      };
    }
  }

  /**
   * Sign out current user session
   */
  static async logout(): Promise<AuthResponse<null>> {
    try {
      await supabase.auth.signOut();
      return {
        success: true,
        message: 'Signed out successfully',
        data: null,
        statusCode: 200,
      };
    } catch (e: any) {
      return {
        success: false,
        message: 'Sign out failed',
        data: null,
        error: e.message,
        statusCode: 500,
      };
    }
  }
}
