import { handleCors, buildResponse } from '../_shared/response.ts';

export default async function handler(req: Request): Promise<Response> {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    const { conversationId, userId } = await req.json();

    if (!conversationId || !userId) {
      return buildResponse(false, 'Missing required fields: conversationId, userId', null, 'INVALID_INPUT', 400);
    }

    return buildResponse(true, 'Typing indicator stopped', { conversationId, userId, isTyping: false, updatedAt: new Date().toISOString() }, null, 200);
  } catch (error: any) {
    return buildResponse(false, 'Failed to update typing state', null, error?.message || 'Server error', 500);
  }
}
