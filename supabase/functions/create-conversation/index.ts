import { handleCors, buildResponse } from '../_shared/response.ts';

export default async function handler(req: Request): Promise<Response> {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    const { type, memberIds, title, createdBy, relatedEntityType, relatedEntityId } = await req.json();

    if (!type || !memberIds || !Array.isArray(memberIds) || memberIds.length === 0) {
      return buildResponse(false, 'Missing required fields: type, memberIds array', null, 'INVALID_INPUT', 400);
    }

    const conversation = {
      id: `conv-${Date.now()}`,
      type,
      title: title || (type === 'DIRECT' ? 'Direct Message' : 'Group Chat'),
      createdBy: createdBy || memberIds[0],
      memberIds,
      relatedEntityType: relatedEntityType || null,
      relatedEntityId: relatedEntityId || null,
      lastMessageAt: new Date().toISOString(),
      lastMessageText: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return buildResponse(true, 'Conversation created successfully', conversation, null, 200);
  } catch (error: any) {
    return buildResponse(false, 'Failed to create conversation', null, error?.message || 'Server error', 500);
  }
}
