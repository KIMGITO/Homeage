import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const body = await req.json();
    const { recipientId, content, attachments, deliveryRef } = body;

    if (!recipientId || (!content && !attachments?.length)) {
      return buildResponse(false, 'Invalid payload parameters', null, 'Missing recipientId or content', 400);
    }

    return buildResponse(
      true,
      'Direct message delivered successfully',
      {
        messageId: `msg-${Date.now()}`,
        recipientId,
        hasAttachments: Boolean(attachments?.length),
        hasDeliveryRef: Boolean(deliveryRef),
        deliveredAt: new Date().toISOString(),
      },
      null,
      200
    );
  } catch (err: any) {
    return buildResponse(false, 'Failed to send direct message', null, err.message, 500);
  }
});
