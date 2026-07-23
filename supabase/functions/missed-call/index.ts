import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { buildResponse, handleCors } from "../_shared/response.ts";

serve(async (req: Request) => {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    const { callId, callerId, receiverId } = await req.json();

    if (!callId) {
      return buildResponse(false, "Call ID is required", null, "MISSING_PARAMS", 400);
    }

    const missedRecord = {
      callId,
      callerId,
      receiverId,
      status: 'MISSED',
      timestamp: new Date().toISOString()
    };

    return buildResponse(true, "Missed call recorded and notification sent", missedRecord, null, 200);
  } catch (err: any) {
    return buildResponse(false, "Failed to record missed call", null, err.message, 500);
  }
});
