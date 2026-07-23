import { AppNotification, NotificationType, NotificationPriority } from '../types/communication';
import { ToastService } from './ToastService';
import { PreferenceService } from './PreferenceService';
import { NotificationSoundService } from '../../../services/NotificationSoundService';

const NOTIFICATIONS_STORAGE_KEY = 'homage_notifications_v1';

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-101',
    receiverId: 'usr-dispatcher-1',
    senderId: 'shop-1',
    senderName: 'Nairobi Fashion Hub',
    title: '📦 New Delivery Request',
    body: 'Nairobi Fashion Hub created a delivery request to Kilimani (DEL-9081).',
    type: 'NEW_DELIVERY',
    priority: 'HIGH',
    deepLink: '#delivery-DEL-9081',
    metadata: { deliveryId: 'DEL-9081', shopId: 'shop-1' },
    createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    readAt: null,
  },
  {
    id: 'notif-102',
    receiverId: 'rider-1',
    senderId: 'usr-dispatcher-1',
    senderName: 'Central Control Hub',
    title: '🚚 Delivery Assigned',
    body: 'You have been assigned to delivery DEL-9079 for Westlands Avenue.',
    type: 'DELIVERY_ASSIGNED',
    priority: 'HIGH',
    deepLink: '#task-DEL-9079',
    metadata: { deliveryId: 'DEL-9079' },
    createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    readAt: null,
  },
  {
    id: 'notif-103',
    receiverId: 'rider-1',
    senderId: null,
    senderName: 'System Payroll',
    title: '💰 Wallet Credited & Bonus Awarded',
    body: 'KES 500 Daily Sprinter bonus credited to your wallet balance!',
    type: 'BONUS_AWARDED',
    priority: 'NORMAL',
    deepLink: '#wallet',
    metadata: { bonusAmount: 500 },
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    readAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
  },
  {
    id: 'notif-104',
    receiverId: 'shop-1',
    senderId: 'rider-1',
    senderName: 'Kipchoge Alex',
    title: '✅ Delivery Completed',
    body: 'Parcel DEL-9078 delivered to Samuel Kamau. COD KES 2,500 collected.',
    type: 'DELIVERY_COMPLETED',
    priority: 'NORMAL',
    deepLink: '#history',
    metadata: { deliveryId: 'DEL-9078', codAmount: 2500 },
    createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    readAt: new Date(Date.now() - 1000 * 60 * 150).toISOString(),
  },
];

class NotificationServiceClass {
  private notifications: AppNotification[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const raw = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
      if (raw) {
        this.notifications = JSON.parse(raw);
      } else {
        this.notifications = INITIAL_NOTIFICATIONS;
        this.saveToStorage();
      }
    } catch {
      this.notifications = INITIAL_NOTIFICATIONS;
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(this.notifications));
    } catch (e) {
      console.error('Failed to save notifications', e);
    }
  }

  getNotificationsForUser(userId: string): AppNotification[] {
    return this.notifications
      .filter((n) => n.receiverId === userId || n.receiverId === 'ALL')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  getUnreadCount(userId: string): number {
    return this.notifications.filter(
      (n) => (n.receiverId === userId || n.receiverId === 'ALL') && !n.readAt && !n.archivedAt
    ).length;
  }

  createNotification(params: {
    receiverId: string;
    senderId?: string | null;
    senderName?: string;
    title: string;
    body: string;
    type: NotificationType;
    priority?: NotificationPriority;
    deepLink?: string | null;
    metadata?: Record<string, any>;
    icon?: string;
    image?: string;
  }): AppNotification {
    const prefs = PreferenceService.getPreferences(params.receiverId);

    const notification: AppNotification = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      receiverId: params.receiverId,
      senderId: params.senderId || null,
      senderName: params.senderName,
      title: params.title,
      body: params.body,
      type: params.type,
      priority: params.priority || 'NORMAL',
      deepLink: params.deepLink || null,
      metadata: params.metadata || {},
      icon: params.icon || 'bell',
      image: params.image,
      createdAt: new Date().toISOString(),
      readAt: null,
      archivedAt: null,
    };

    if (PreferenceService.shouldDeliverNotification(prefs, params.type, 'inApp')) {
      this.notifications.unshift(notification);
      this.saveToStorage();

      // Trigger custom native sound effect
      let soundType = 'message';
      let category = 'New Messages';
      if (params.type === 'NEW_DELIVERY' || params.type === 'DELIVERY_ASSIGNED') {
        soundType = 'delivery_request';
        category = 'New Deliveries';
      } else if (params.type === 'DELIVERY_COMPLETED' || params.type === 'BONUS_AWARDED' || params.type === 'WALLET_UPDATED') {
        soundType = 'success';
        category = 'Delivery Updates';
      } else if (params.type === 'DELIVERY_FAILED' || params.type === 'ACCOUNT_SUSPENDED') {
        soundType = 'error';
        category = 'System Alerts';
      } else if (params.type === 'SYSTEM_ALERT' || params.type === 'ANNOUNCEMENT') {
        soundType = 'warning';
        category = 'System Alerts';
      }

      NotificationSoundService.playSound(soundType, params.receiverId, category);

      ToastService.show(
        params.title,
        params.body,
        params.type === 'DELIVERY_FAILED' || params.type === 'ACCOUNT_SUSPENDED'
          ? 'error'
          : params.type === 'DELIVERY_COMPLETED' || params.type === 'BONUS_AWARDED' || params.type === 'ACCOUNT_APPROVED'
          ? 'success'
          : 'info',
        {
          actionLabel: 'View',
          onAction: () => {
            if (params.deepLink) window.location.hash = params.deepLink;
          },
        }
      );
    }

    return notification;
  }

  markAsRead(notificationId: string, userId: string) {
    this.notifications = this.notifications.map((n) =>
      n.id === notificationId && (n.receiverId === userId || n.receiverId === 'ALL')
        ? { ...n, readAt: new Date().toISOString() }
        : n
    );
    this.saveToStorage();
  }

  markAllAsRead(userId: string) {
    const now = new Date().toISOString();
    this.notifications = this.notifications.map((n) =>
      (n.receiverId === userId || n.receiverId === 'ALL') && !n.readAt ? { ...n, readAt: now } : n
    );
    this.saveToStorage();
  }

  archiveNotification(notificationId: string, userId: string) {
    this.notifications = this.notifications.map((n) =>
      n.id === notificationId && (n.receiverId === userId || n.receiverId === 'ALL')
        ? { ...n, archivedAt: new Date().toISOString() }
        : n
    );
    this.saveToStorage();
  }

  deleteNotification(notificationId: string) {
    this.notifications = this.notifications.filter((n) => n.id !== notificationId);
    this.saveToStorage();
  }

  restoreNotification(notification: AppNotification) {
    const existingIndex = this.notifications.findIndex((n) => n.id === notification.id);
    const restored = { ...notification, archivedAt: null, isArchived: false, isDeleted: false };
    delete (restored as any).deleted_at;
    delete (restored as any).deletedAt;
    delete (restored as any).archived_at;
    delete (restored as any).archivedAt;

    if (existingIndex >= 0) {
      this.notifications[existingIndex] = restored;
    } else {
      this.notifications.unshift(restored);
    }
    this.saveToStorage();
  }
}

export const NotificationService = new NotificationServiceClass();
