// ====================================================================
// EDGE FUNCTIONS SHARED RESPONSE BUILDER & CORS HELPERS
// ====================================================================

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T | null;
  error: string | null;
  statusCode: number;
}

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE',
};

export function buildResponse<T>(
  success: boolean,
  message: string,
  data: T | null = null,
  error: string | null = null,
  statusCode: number = 200
): Response {
  const body: ApiResponse<T> = {
    success,
    message,
    data,
    error,
    statusCode,
  };

  return new Response(JSON.stringify(body), {
    status: statusCode,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

export function handleCors(req: Request): Response | null {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  return null;
}
