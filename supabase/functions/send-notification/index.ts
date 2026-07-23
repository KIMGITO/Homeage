import { handleCors, buildResponse } from '../_shared/response.ts';

export default async function handler(req: Request): Promise<Response> {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    const body = await req.json();
    const { receiverId, senderId, title, body: notificationBody, type, icon, priority, deepLink, metadata } = body;

    if (!receiverId || !title || !notificationBody) {
      return buildResponse(false, 'Missing required fields: receiverId, title, body', null, 'INVALID_INPUT', 400);
    }

    const notification = {
      id: `notif-${Date.now()}`,
      receiverId,
      senderId: senderId || null,
      title,
      body: notificationBody,
      type: type || 'SYSTEM',
      icon: icon || 'bell',
      priority: priority || 'NORMAL',
      deepLink: deepLink || null,
      metadata: metadata || {},
      createdAt: new Date().toISOString(),
      readAt: null,
      archivedAt: null,
    };

    return buildResponse(true, 'Notification sent successfully', notification, null, 200);
  } catch (error: any) {
    return buildResponse(false, 'Failed to send notification', null, error?.message || 'Server error', 500);
  }
}
