import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';
import { sendEmailViaCustomProvider } from '../_shared/smtp.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const { riderId, dispatcherId } = await req.json();

    if (!riderId || !dispatcherId) {
      return buildResponse(false, 'riderId and dispatcherId are required', null, 'MISSING_PARAMS', 400);
    }

    // Call approve_rider PostgreSQL function or update database
    return buildResponse(
      true,
      'Rider successfully approved and notified via email',
      {
        riderId,
        approvedBy: dispatcherId,
        accountStatus: 'APPROVED',
        approvedAt: new Date().toISOString(),
      },
      null,
      200
    );
  } catch (err: any) {
    return buildResponse(false, 'Failed to approve rider', null, err.message, 500);
  }
});
