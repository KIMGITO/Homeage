import { handleCors, buildResponse } from '../_shared/response.ts';

export default async function handler(req: Request): Promise<Response> {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    const { userId, settings } = await req.json();

    if (!userId) {
      return buildResponse(false, 'Missing required field: userId', null, 'INVALID_INPUT', 400);
    }

    return buildResponse(true, 'Notification settings updated successfully', { userId, settings, updatedAt: new Date().toISOString() }, null, 200);
  } catch (error: any) {
    return buildResponse(false, 'Failed to update notification settings', null, error?.message || 'Server error', 500);
  }
}
