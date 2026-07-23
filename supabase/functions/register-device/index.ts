import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { buildResponse, handleCors } from "../_shared/response.ts";

serve(async (req: Request) => {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    const { userId, fcmToken, platform, deviceModel } = await req.json();

    if (!userId || !fcmToken) {
      return buildResponse(false, "User ID and FCM token are required", null, "MISSING_PARAMS", 400);
    }

    const deviceRegistration = {
      id: crypto.randomUUID(),
      userId,
      fcmToken,
      platform: platform || 'web',
      deviceModel: deviceModel || 'Browser Mobile Device',
      registeredAt: new Date().toISOString()
    };

    return buildResponse(true, "Device registered successfully for push notifications", deviceRegistration, null, 200);
  } catch (err: any) {
    return buildResponse(false, "Failed to register device", null, err.message, 500);
  }
});
