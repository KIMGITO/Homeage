import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const url = new URL(req.url);
    const q = url.searchParams.get('q')?.trim() || '';
    const limit = Math.max(1, parseInt(url.searchParams.get('limit') || '20', 10));

    return buildResponse(
      true,
      'Public location search completed',
      {
        query: q,
        limit,
        fuzzyMatch: true,
      },
      null,
      200
    );
  } catch (err: any) {
    return buildResponse(false, 'Search failed', null, err.message, 500);
  }
});
