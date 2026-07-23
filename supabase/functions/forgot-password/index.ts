import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';
import { sendEmailViaCustomProvider } from '../_shared/smtp.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const { email } = await req.json();

    if (!email) {
      return buildResponse(false, 'Email address is required', null, 'MISSING_EMAIL', 400);
    }

    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();

    const mailRes = await sendEmailViaCustomProvider({
      to: email,
      subject: 'Homage Logistics - Password Reset Authorization Code',
      html: `
        <div style="font-family: sans-serif; padding: 20px;">
          <h2>Password Reset Request</h2>
          <p>Your password reset code is: <strong>${resetCode}</strong></p>
          <p>Valid for 10 minutes.</p>
        </div>
      `,
    });

    if (!mailRes.success) {
      return buildResponse(false, 'Failed to dispatch reset email', null, mailRes.error, 500);
    }

    return buildResponse(true, 'Password reset verification code dispatched to email', { email, devCode: resetCode }, null, 200);
  } catch (err: any) {
    return buildResponse(false, 'Forgot password request error', null, err.message, 500);
  }
});
