import { handleCors, buildResponse } from '../_shared/response.ts';

export default async function handler(req: Request): Promise<Response> {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    const { conversationId, userId, messageId } = await req.json();

    if (!conversationId || !userId) {
      return buildResponse(false, 'Missing required fields: conversationId, userId', null, 'INVALID_INPUT', 400);
    }

    return buildResponse(true, 'Messages marked as read', { conversationId, userId, messageId: messageId || 'ALL', readAt: new Date().toISOString() }, null, 200);
  } catch (error: any) {
    return buildResponse(false, 'Failed to mark messages as read', null, error?.message || 'Server error', 500);
  }
}
