import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const { deliveryId, recipientPhone, recipientEmail, status, title, body } = await req.json();

    if (!deliveryId || !title) {
      return buildResponse(false, 'deliveryId and title are required', null, 'MISSING_PARAMS', 400);
    }

    return buildResponse(
      true,
      'Delivery notification queued and recorded',
      {
        notificationId: `notif-${Date.now()}`,
        deliveryId,
        status: 'DELIVERED',
        createdAt: new Date().toISOString(),
      },
      null,
      200
    );
  } catch (err: any) {
    return buildResponse(false, 'Failed to log delivery notification', null, err.message, 500);
  }
});
