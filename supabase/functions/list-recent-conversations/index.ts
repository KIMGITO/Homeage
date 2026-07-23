import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const url = new URL(req.url);
    const userId = url.searchParams.get('userId') || '';
    const role = url.searchParams.get('role') || 'USER';

    return buildResponse(
      true,
      'Recent conversations loaded',
      {
        userId,
        role,
        sortedBy: 'last_message_at_desc',
      },
      null,
      200
    );
  } catch (err: any) {
    return buildResponse(false, 'Failed to fetch conversations', null, err.message, 500);
  }
});
