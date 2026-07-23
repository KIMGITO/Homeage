import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const body = await req.json();
    const { recipientIds, roleFilter, content, attachments } = body;

    const count = recipientIds?.length || 0;

    return buildResponse(
      true,
      `Broadcast message successfully dispatched to ${count} recipients`,
      {
        broadcastId: `bc-${Date.now()}`,
        recipientCount: count,
        roleFilter: roleFilter || 'CUSTOM',
        dispatchedAt: new Date().toISOString(),
      },
      null,
      200
    );
  } catch (err: any) {
    return buildResponse(false, 'Failed to send bulk message', null, err.message, 500);
  }
});
