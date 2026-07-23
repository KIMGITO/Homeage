export interface NotificationRecord {
  id: string;
  userId: string;
  title: string;
  body: string;
  channel: 'PUSH' | 'EMAIL' | 'SMS';
  status: 'DELIVERED' | 'READ' | 'FAILED' | 'PENDING';
  createdAt: string;
}

export class NotificationService {
  private static notifications: NotificationRecord[] = [];

  /**
   * Dispatch a push or system notification to a user
   */
  static async sendNotification(
    userId: string,
    title: string,
    body: string,
    channel: 'PUSH' | 'EMAIL' | 'SMS' = 'PUSH'
  ): Promise<NotificationRecord> {
    const record: NotificationRecord = {
      id: `notif-${Date.now()}`,
      userId,
      title,
      body,
      channel,
      status: 'DELIVERED',
      createdAt: new Date().toISOString(),
    };

    this.notifications.push(record);
    console.log(`[NotificationService] Sent ${channel} notification to user ${userId}: "${title}"`);

    return record;
  }

  /**
   * Get notification history for a user
   */
  static async getUserNotifications(userId: string): Promise<NotificationRecord[]> {
    return this.notifications.filter((n) => n.userId === userId);
  }

  /**
   * Mark a notification as read
   */
  static async markAsRead(notificationId: string): Promise<boolean> {
    const notif = this.notifications.find((n) => n.id === notificationId);
    if (notif) {
      notif.status = 'READ';
      return true;
    }
    return false;
  }
}
