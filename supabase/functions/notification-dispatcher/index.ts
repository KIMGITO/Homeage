import { handleCors, buildResponse } from '../_shared/response.ts';

export default async function handler(req: Request): Promise<Response> {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    const { title, body, type, metadata } = await req.json();

    const result = {
      targetRole: 'DISPATCHER',
      title: title || 'Central Hub Alert',
      body: body || 'Dispatcher operational notification',
      type: type || 'SYSTEM_ALERT',
      dispatchedAt: new Date().toISOString(),
      metadata: metadata || {},
    };

    return buildResponse(true, 'Dispatcher notification broadcast sent', result, null, 200);
  } catch (error: any) {
    return buildResponse(false, 'Failed to dispatch notification', null, error?.message || 'Server error', 500);
  }
}
