import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const { userId, fullName, phone, businessName, businessLocation, vehicle, plateNumber } = await req.json();

    if (!userId) {
      return buildResponse(false, 'userId is required', null, 'MISSING_USER_ID', 400);
    }

    return buildResponse(
      true,
      'User profile updated successfully',
      {
        userId,
        fullName,
        phone,
        businessName,
        businessLocation,
        vehicle,
        plateNumber,
        updatedAt: new Date().toISOString(),
      },
      null,
      200
    );
  } catch (err: any) {
    return buildResponse(false, 'Update profile error', null, err.message, 500);
  }
});
