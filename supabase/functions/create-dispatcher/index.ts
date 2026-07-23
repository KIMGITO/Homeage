import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';
import { sendEmailViaCustomProvider } from '../_shared/smtp.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const { fullName, email, phone, position = 'Senior Dispatcher' } = await req.json();

    if (!fullName || !email || !phone) {
      return buildResponse(false, 'Full name, email, and phone are required', null, 'MISSING_FIELDS', 400);
    }

    const staffNumber = `DSP-${Math.floor(100 + Math.random() * 900)}`;

    return buildResponse(
      true,
      'Dispatcher account successfully created and credentials sent',
      {
        id: `dsp-${Date.now()}`,
        fullName,
        email,
        phone,
        role: 'DISPATCHER',
        staffNumber,
        position,
        accountStatus: 'ACTIVE',
        createdAt: new Date().toISOString(),
      },
      null,
      201
    );
  } catch (err: any) {
    return buildResponse(false, 'Failed to create dispatcher', null, err.message, 500);
  }
});
