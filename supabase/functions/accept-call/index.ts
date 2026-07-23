import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { buildResponse, handleCors } from "../_shared/response.ts";

serve(async (req: Request) => {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    const { callId, userId } = await req.json();

    if (!callId || !userId) {
      return buildResponse(false, "Call ID and User ID are required", null, "MISSING_PARAMS", 400);
    }

    const result = {
      callId,
      userId,
      status: 'ACTIVE',
      connectedAt: new Date().toISOString()
    };

    return buildResponse(true, "Call accepted", result, null, 200);
  } catch (err: any) {
    return buildResponse(false, "Failed to accept call", null, err.message, 500);
  }
});
