import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const url = new URL(req.url);
    const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10));
    const pageSize = Math.max(1, parseInt(url.searchParams.get('pageSize') || '100', 10));
    const search = url.searchParams.get('search')?.trim() || '';
    const sortBy = url.searchParams.get('sortBy') || 'location_name';
    const sortOrder = (url.searchParams.get('sortOrder') || 'asc').toLowerCase() === 'desc' ? 'desc' : 'asc';

    // Return standardized API payload response structure
    return buildResponse(
      true,
      'Locations retrieved successfully',
      {
        page,
        pageSize,
        search,
        sortBy,
        sortOrder,
        queryCapabilities: ['limit', 'offset', 'order', 'count', 'ilike'],
      },
      null,
      200
    );
  } catch (err: any) {
    return buildResponse(false, 'Failed to list locations', null, err.message, 500);
  }
});
