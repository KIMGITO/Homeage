import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { buildResponse, handleCors } from "../_shared/response.ts";

serve(async (req: Request) => {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    const { callId, senderId, receiverId, messageType, payload } = await req.json();

    if (!callId || !senderId || !receiverId || !messageType) {
      return buildResponse(false, "Missing required signalling parameters", null, "MISSING_PARAMS", 400);
    }

    const signalRecord = {
      signalId: crypto.randomUUID(),
      callId,
      senderId,
      receiverId,
      messageType,
      payload,
      createdAt: new Date().toISOString()
    };

    return buildResponse(true, "Signalling message dispatched", signalRecord, null, 200);
  } catch (err: any) {
    return buildResponse(false, "Failed to process call signalling", null, err.message, 500);
  }
});
