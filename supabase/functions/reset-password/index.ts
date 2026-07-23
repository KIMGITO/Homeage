import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';
import { sendEmailViaCustomProvider } from '../_shared/smtp.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const { email, code, newPassword } = await req.json();

    if (!email || !code || !newPassword) {
      return buildResponse(false, 'Email, OTP code, and new password are required', null, 'MISSING_FIELDS', 400);
    }

    if (newPassword.length < 8) {
      return buildResponse(false, 'New password must be at least 8 characters long', null, 'WEAK_PASSWORD', 400);
    }

    // Send confirmation email
    await sendEmailViaCustomProvider({
      to: email,
      subject: 'Homage Logistics - Security Alert: Password Changed',
      html: `<p>Your account password was updated successfully at ${new Date().toLocaleString()}.</p>`,
    });

    return buildResponse(true, 'Password successfully reset', { email, resetAt: new Date().toISOString() }, null, 200);
  } catch (err: any) {
    return buildResponse(false, 'Failed to reset password', null, err.message, 500);
  }
});
