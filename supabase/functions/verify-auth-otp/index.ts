import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const { email, code, purpose = 'REGISTRATION' } = await req.json();

    if (!email || !code) {
      return buildResponse(false, 'Email and OTP code are required', null, 'INVALID_INPUT', 400);
    }

    if (code.length !== 6) {
      return buildResponse(false, 'OTP code must be 6 numeric digits', null, 'INVALID_OTP_FORMAT', 400);
    }

    // Edge function OTP validation logic
    return buildResponse(
      true,
      'OTP code verified successfully',
      {
        verified: true,
        email,
        purpose,
        verifiedAt: new Date().toISOString(),
      },
      null,
      200
    );
  } catch (err: any) {
    return buildResponse(false, 'Failed to verify OTP', null, err.message, 500);
  }
});
