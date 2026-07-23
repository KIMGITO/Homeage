import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const { fullName, email, phone, password, vehicle, plateNumber, nationalId, emergencyContact } = await req.json();

    if (!fullName || !email || !phone || !password || !vehicle || !plateNumber || !nationalId || !emergencyContact) {
      return buildResponse(false, 'All rider registration fields are required', null, 'MISSING_FIELDS', 400);
    }

    return buildResponse(
      true,
      'Rider application received. Awaiting dispatcher verification.',
      {
        id: `rider-${Date.now()}`,
        fullName,
        email,
        phone,
        role: 'RIDER',
        vehicle,
        plateNumber: plateNumber.toUpperCase(),
        nationalId,
        emergencyContact,
        accountStatus: 'PENDING_VERIFICATION',
        createdAt: new Date().toISOString(),
      },
      null,
      201
    );
  } catch (err: any) {
    return buildResponse(false, 'Rider registration error', null, err.message, 500);
  }
});
