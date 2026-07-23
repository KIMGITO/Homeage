import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { buildResponse, handleCors } from "../_shared/response.ts";

serve(async (req: Request) => {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    const { callerId, callerName, callerRole, callerHomageId, receiverId, receiverName, receiverRole, receiverHomageId, callType } = await req.json();

    if (!callerId || !receiverId) {
      return buildResponse(false, "Caller and receiver IDs are required", null, "MISSING_PARAMS", 400);
    }

    const callId = crypto.randomUUID();
    const callData = {
      callId,
      callerId,
      callerName: callerName || 'Unknown User',
      callerRole: callerRole || 'DISPATCHER',
      callerHomageId: callerHomageId || 'DIS-000001',
      receiverId,
      receiverName: receiverName || 'Target User',
      receiverRole: receiverRole || 'RIDER',
      receiverHomageId: receiverHomageId || 'RID-000001',
      callType: callType || 'VOICE',
      status: 'RINGING',
      createdAt: new Date().toISOString()
    };

    return buildResponse(true, "Call initiated successfully", callData, null, 200);
  } catch (err: any) {
    return buildResponse(false, "Failed to initiate call", null, err.message, 500);
  }
});
