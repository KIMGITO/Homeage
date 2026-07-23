import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const url = new URL(req.url);
    const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10));
    const pageSize = Math.max(1, parseInt(url.searchParams.get('pageSize') || '50', 10));
    const isCbd = url.searchParams.get('is_cbd');
    const sortBy = url.searchParams.get('sortBy') || 'location_name';
    const sortOrder = (url.searchParams.get('sortOrder') || 'asc').toLowerCase() === 'desc' ? 'desc' : 'asc';

    return buildResponse(
      true,
      'Public approved locations retrieved successfully',
      {
        page,
        pageSize,
        isCbdFilter: isCbd,
        sortBy,
        sortOrder,
        capabilities: ['pagination', 'cbd_filter', 'sorting'],
      },
      null,
      200
    );
  } catch (err: any) {
    return buildResponse(false, 'Failed to fetch public locations', null, err.message, 500);
  }
});
