import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { buildResponse, handleCors } from "../_shared/response.ts";

serve(async (req: Request) => {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    const url = new URL(req.url);
    const userId = url.searchParams.get("userId") || "current";

    const logs = [
      {
        id: "call-log-1",
        callerId: "dsp-1",
        callerName: "Central Control Admin",
        callerRole: "DISPATCHER",
        callerHomageId: "DIS-000001",
        receiverId: "rider-1",
        receiverName: "Kipchoge Alex",
        receiverRole: "RIDER",
        receiverHomageId: "RID-000001",
        callType: "VOICE",
        status: "COMPLETED",
        startedAt: new Date(Date.now() - 3600000).toISOString(),
        endedAt: new Date(Date.now() - 3420000).toISOString(),
        durationSeconds: 180,
        createdAt: new Date(Date.now() - 3600000).toISOString()
      },
      {
        id: "call-log-2",
        callerId: "shop-1",
        callerName: "Sarah Wanjiku",
        callerRole: "SHOP",
        callerHomageId: "SHP-000001",
        receiverId: "dsp-1",
        receiverName: "Central Control Admin",
        receiverRole: "DISPATCHER",
        receiverHomageId: "DIS-000001",
        callType: "VOICE",
        status: "MISSED",
        startedAt: new Date(Date.now() - 7200000).toISOString(),
        endedAt: null,
        durationSeconds: 0,
        createdAt: new Date(Date.now() - 7200000).toISOString()
      }
    ];

    return buildResponse(true, "Call history retrieved", { userId, logs }, null, 200);
  } catch (err: any) {
    return buildResponse(false, "Failed to retrieve call history", null, err.message, 500);
  }
});
