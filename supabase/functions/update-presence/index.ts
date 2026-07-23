import { handleCors, buildResponse } from '../_shared/response.ts';

export default async function handler(req: Request): Promise<Response> {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    const { userId, status, currentRole } = await req.json();

    if (!userId || !status) {
      return buildResponse(false, 'Missing required fields: userId, status', null, 'INVALID_INPUT', 400);
    }

    const presence = {
      userId,
      status,
      currentRole: currentRole || null,
      lastSeen: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return buildResponse(true, 'User presence updated', presence, null, 200);
  } catch (error: any) {
    return buildResponse(false, 'Failed to update presence', null, error?.message || 'Server error', 500);
  }
}
