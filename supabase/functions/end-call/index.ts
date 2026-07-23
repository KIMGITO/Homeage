import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { buildResponse, handleCors } from "../_shared/response.ts";

serve(async (req: Request) => {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    const { callId, userId, durationSeconds } = await req.json();

    if (!callId) {
      return buildResponse(false, "Call ID is required", null, "MISSING_PARAMS", 400);
    }

    const result = {
      callId,
      endedBy: userId,
      status: 'ENDED',
      durationSeconds: durationSeconds || 0,
      endedAt: new Date().toISOString()
    };

    return buildResponse(true, "Call ended", result, null, 200);
  } catch (err: any) {
    return buildResponse(false, "Failed to end call", null, err.message, 500);
  }
});
