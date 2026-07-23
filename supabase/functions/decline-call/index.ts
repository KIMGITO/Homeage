import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { buildResponse, handleCors } from "../_shared/response.ts";

serve(async (req: Request) => {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    const { callId, userId, reason } = await req.json();

    if (!callId || !userId) {
      return buildResponse(false, "Call ID and User ID are required", null, "MISSING_PARAMS", 400);
    }

    const result = {
      callId,
      userId,
      status: 'DECLINED',
      reason: reason || 'DECLINED_BY_USER',
      declinedAt: new Date().toISOString()
    };

    return buildResponse(true, "Call declined", result, null, 200);
  } catch (err: any) {
    return buildResponse(false, "Failed to decline call", null, err.message, 500);
  }
});
