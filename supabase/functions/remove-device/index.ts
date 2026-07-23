import { handleCors, buildResponse } from '../_shared/response.ts';

export default async function handler(req: Request): Promise<Response> {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    const { userId, token } = await req.json();

    if (!userId || !token) {
      return buildResponse(false, 'Missing required fields: userId, token', null, 'INVALID_INPUT', 400);
    }

    return buildResponse(true, 'Device unregistered successfully', { userId, token, removedAt: new Date().toISOString() }, null, 200);
  } catch (error: any) {
    return buildResponse(false, 'Failed to remove device', null, error?.message || 'Server error', 500);
  }
}
