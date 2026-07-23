import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const body = await req.json();
    const { id, location_name, price, is_cbd, is_active } = body;

    if (!id) {
      return buildResponse(false, 'Location ID is required', null, 'MISSING_ID', 400);
    }

    const updates: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };

    if (location_name !== undefined) updates.location_name = String(location_name).trim();
    if (price !== undefined) updates.price = Number(price);
    if (is_cbd !== undefined) updates.is_cbd = Boolean(is_cbd);
    if (is_active !== undefined) updates.is_active = Boolean(is_active);

    return buildResponse(true, 'Location updated successfully', { id, ...updates }, null, 200);
  } catch (err: any) {
    return buildResponse(false, 'Failed to update location', null, err.message, 500);
  }
});
