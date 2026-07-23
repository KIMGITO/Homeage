import { handleCors, buildResponse } from '../_shared/response.ts';

export default async function handler(req: Request): Promise<Response> {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    const { riderId, title, body, type, metadata } = await req.json();

    const result = {
      targetRole: 'RIDER',
      riderId: riderId || 'ALL_RIDERS',
      title: title || 'Rider Task Alert',
      body: body || 'New task assigned or status update',
      type: type || 'DELIVERY_ASSIGNED',
      dispatchedAt: new Date().toISOString(),
      metadata: metadata || {},
    };

    return buildResponse(true, 'Rider notification sent successfully', result, null, 200);
  } catch (error: any) {
    return buildResponse(false, 'Failed to send rider notification', null, error?.message || 'Server error', 500);
  }
}
