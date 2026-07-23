import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const url = new URL(req.url);
    const q = url.searchParams.get('q')?.trim() || '';
    const roleFilter = url.searchParams.get('role') || 'ALL';

    return buildResponse(
      true,
      'User search performed successfully',
      {
        query: q,
        roleFilter,
      },
      null,
      200
    );
  } catch (err: any) {
    return buildResponse(false, 'User search failed', null, err.message, 500);
  }
});
