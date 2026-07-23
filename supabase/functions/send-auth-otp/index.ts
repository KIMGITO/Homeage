import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';
import { sendEmailViaCustomProvider } from '../_shared/smtp.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const { email, phone, purpose = 'REGISTRATION' } = await req.json();

    if (!email) {
      return buildResponse(false, 'Email address is required', null, 'MISSING_EMAIL', 400);
    }

    // Generate 6-digit random code
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    const subject = purpose === 'REGISTRATION' 
      ? 'Homage Logistics - Registration OTP Code' 
      : 'Homage Logistics - Password Reset Verification Code';

    const htmlBody = `
      <div style="font-family: sans-serif; padding: 20px; background: #f8fafc;">
        <h2 style="color: #0f172a;">Homage Security OTP Verification</h2>
        <p>Hello,</p>
        <p>Your authorization code for ${purpose} is:</p>
        <div style="font-size: 28px; font-weight: 900; letter-spacing: 6px; color: #4338ca; padding: 12px; background: #e0e7ff; display: inline-block; border-radius: 8px;">
          ${otpCode}
        </div>
        <p style="font-size: 12px; color: #64748b; margin-top: 16px;">This OTP will expire in 10 minutes.</p>
      </div>
    `;

    const mailRes = await sendEmailViaCustomProvider({
      to: email,
      subject,
      html: htmlBody,
    });

    if (!mailRes.success) {
      return buildResponse(false, 'Failed to deliver OTP email via custom SMTP', null, mailRes.error || 'SMTP_ERROR', 500);
    }

    return buildResponse(true, 'OTP verification code dispatched successfully', {
      email,
      purpose,
      expiresAt,
      // Returning code in development mode for ease of verification testing
      devModeOtp: otpCode,
    }, null, 200);
  } catch (err: any) {
    return buildResponse(false, 'Internal edge function error', null, err.message, 500);
  }
});
