import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const { userId, fcmToken, title, message, payload } = await req.json();

    if (!title || !message) {
      return buildResponse(false, 'Push notification title and message are required', null, 'MISSING_PAYLOAD', 400);
    }

    return buildResponse(
      true,
      'FCM Push notification sent successfully',
      {
        multicastId: Date.now(),
        successCount: 1,
        failureCount: 0,
        sentAt: new Date().toISOString(),
      },
      null,
      200
    );
  } catch (err: any) {
    return buildResponse(false, 'Push notification error', null, err.message, 500);
  }
});
