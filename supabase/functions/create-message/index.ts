import { handleCors, buildResponse } from '../_shared/response.ts';

export default async function handler(req: Request): Promise<Response> {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    const { conversationId, senderId, content, type, replyToMessageId, attachments } = await req.json();

    if (!conversationId || !senderId || !content) {
      return buildResponse(false, 'Missing required fields: conversationId, senderId, content', null, 'INVALID_INPUT', 400);
    }

    const message = {
      id: `msg-${Date.now()}`,
      conversationId,
      senderId,
      content,
      type: type || 'TEXT',
      replyToMessageId: replyToMessageId || null,
      attachments: attachments || [],
      isEdited: false,
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return buildResponse(true, 'Message created and broadcasted', message, null, 200);
  } catch (error: any) {
    return buildResponse(false, 'Failed to create message', null, error?.message || 'Server error', 500);
  }
}
