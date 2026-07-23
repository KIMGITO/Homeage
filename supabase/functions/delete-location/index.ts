import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const { id } = await req.json();

    if (!id) {
      return buildResponse(false, 'Location ID is required', null, 'MISSING_ID', 400);
    }

    return buildResponse(true, 'Location deleted successfully', { id }, null, 200);
  } catch (err: any) {
    return buildResponse(false, 'Failed to delete location', null, err.message, 500);
  }
});
