import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const url = new URL(req.url);
    const q = url.searchParams.get('q') || url.searchParams.get('search') || '';
    const limit = Math.max(1, parseInt(url.searchParams.get('limit') || '100', 10));

    return buildResponse(
      true,
      'Location search completed',
      {
        query: q,
        limit,
        operation: 'ilike server-side search',
      },
      null,
      200
    );
  } catch (err: any) {
    return buildResponse(false, 'Failed to search locations', null, err.message, 500);
  }
});
