import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const body = await req.json();
    const { location_name, price, is_cbd = false, created_by = 'Dispatcher' } = body;

    if (!location_name || typeof location_name !== 'string' || !location_name.trim()) {
      return buildResponse(false, 'Valid location_name is required', null, 'INVALID_INPUT', 400);
    }

    if (price === undefined || isNaN(Number(price)) || Number(price) < 0) {
      return buildResponse(false, 'Valid non-negative price is required', null, 'INVALID_INPUT', 400);
    }

    const newLocation = {
      id: crypto.randomUUID(),
      location_name: location_name.trim(),
      price: Number(price),
      is_cbd: Boolean(is_cbd),
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by,
    };

    return buildResponse(true, 'Location created successfully', newLocation, null, 201);
  } catch (err: any) {
    return buildResponse(false, 'Failed to create location', null, err.message, 500);
  }
});
