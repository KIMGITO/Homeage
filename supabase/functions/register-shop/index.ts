import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const { fullName, email, phone, password, businessName, businessLocation } = await req.json();

    if (!fullName || !email || !phone || !password || !businessName || !businessLocation) {
      return buildResponse(false, 'All shop registration fields are required', null, 'MISSING_FIELDS', 400);
    }

    return buildResponse(
      true,
      'Shop registration successful',
      {
        id: `shop-${Date.now()}`,
        fullName,
        email,
        phone,
        role: 'SHOP',
        businessName,
        businessLocation,
        accountStatus: 'ACTIVE',
        isEmailVerified: false,
        createdAt: new Date().toISOString(),
      },
      null,
      201
    );
  } catch (err: any) {
    return buildResponse(false, 'Shop registration error', null, err.message, 500);
  }
});
