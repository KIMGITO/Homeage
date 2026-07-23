import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { buildResponse, handleCors } from "../_shared/response.ts";

serve(async (req: Request) => {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    const { receiverId, callerName, callerHomageId, callId } = await req.json();

    if (!receiverId || !callId) {
      return buildResponse(false, "Receiver ID and Call ID are required", null, "MISSING_PARAMS", 400);
    }

    const notificationPayload = {
      title: `Incoming Voice Call`,
      body: `${callerName || 'Homage User'} (${callerHomageId || 'User'}) is calling you...`,
      data: {
        type: 'INCOMING_VOICE_CALL',
        callId,
        callerName,
        callerHomageId
      }
    };

    return buildResponse(true, "Incoming call push notification dispatched", notificationPayload, null, 200);
  } catch (err: any) {
    return buildResponse(false, "Failed to send incoming call notification", null, err.message, 500);
  }
});
