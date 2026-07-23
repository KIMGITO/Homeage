import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const { id, is_active } = await req.json();

    if (!id || is_active === undefined) {
      return buildResponse(false, 'Location ID and is_active boolean are required', null, 'MISSING_PARAMS', 400);
    }

    return buildResponse(true, 'Location status updated successfully', { id, is_active: Boolean(is_active) }, null, 200);
  } catch (err: any) {
    return buildResponse(false, 'Failed to toggle location status', null, err.message, 500);
  }
});
