import { handleCors, buildResponse } from '../_shared/response.ts';

export default async function handler(req: Request): Promise<Response> {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    const { shopId, title, body, type, metadata } = await req.json();

    const result = {
      targetRole: 'SHOP',
      shopId: shopId || 'ALL_SHOPS',
      title: title || 'Shop Alert',
      body: body || 'Shop operational update',
      type: type || 'NEW_DELIVERY',
      dispatchedAt: new Date().toISOString(),
      metadata: metadata || {},
    };

    return buildResponse(true, 'Shop notification sent successfully', result, null, 200);
  } catch (error: any) {
    return buildResponse(false, 'Failed to send shop notification', null, error?.message || 'Server error', 500);
  }
}
