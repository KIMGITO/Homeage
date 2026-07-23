import { create } from 'zustand';
import { AppNotification, NotificationType, NotificationPriority } from '../types/communication';
import { NotificationService } from '../services/NotificationService';
import { useTrashArchiveStore } from '../../../stores/trashArchiveStore';
import { TrashArchiveService } from '../../../services/backend/TrashArchiveService';

interface NotificationState {
  notifications: AppNotification[];
  unreadCount: number;
  activeFilter: 'ALL' | 'UNREAD' | 'ARCHIVED';
  searchQuery: string;

  loadNotifications: (userId: string) => void;
  setActiveFilter: (filter: 'ALL' | 'UNREAD' | 'ARCHIVED') => void;
  setSearchQuery: (query: string) => void;
  markAsRead: (notificationId: string, userId: string) => void;
  markAllAsRead: (userId: string) => void;
  archiveNotification: (notificationId: string, userId: string) => void;
  deleteNotification: (notificationId: string, userId: string) => void;
  sendNotification: (params: {
    receiverId: string;
    senderId?: string | null;
    senderName?: string;
    title: string;
    body: string;
    type: NotificationType;
    priority?: NotificationPriority;
    deepLink?: string | null;
    metadata?: Record<string, any>;
  }) => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  activeFilter: 'ALL',
  searchQuery: '',

  loadNotifications: (userId) => {
    const list = NotificationService.getNotificationsForUser(userId);
    const unread = NotificationService.getUnreadCount(userId);
    set({ notifications: list, unreadCount: unread });
  },

  setActiveFilter: (filter) => set({ activeFilter: filter }),
  setSearchQuery: (query) => set({ searchQuery: query }),

  markAsRead: (notificationId, userId) => {
    NotificationService.markAsRead(notificationId, userId);
    get().loadNotifications(userId);
  },

  markAllAsRead: (userId) => {
    NotificationService.markAllAsRead(userId);
    get().loadNotifications(userId);
  },

  archiveNotification: (notificationId, userId) => {
    const notif = get().notifications.find((n) => n.id === notificationId);
    if (notif) {
      useTrashArchiveStore.getState().archiveItem({
        itemId: notif.id,
        itemType: 'notification',
        title: notif.title,
        subtitle: notif.body,
        publicReference: `NTF-${notif.id.slice(-4)}`,
        itemData: notif,
        userId,
        actorName: 'User',
        onExecuteArchiveStoreAction: () => {
          get().loadNotifications(userId);
        },
      });

      TrashArchiveService.archiveItem({
        userId,
        itemType: 'notification',
        itemId: notif.id,
        publicReference: `NTF-${notif.id.slice(-4)}`,
        details: { title: notif.title },
      });
    }

    NotificationService.archiveNotification(notificationId, userId);
    get().loadNotifications(userId);
  },

  deleteNotification: (notificationId, userId) => {
    const notif = get().notifications.find((n) => n.id === notificationId);
    if (notif) {
      useTrashArchiveStore.getState().softDeleteItem({
        itemId: notif.id,
        itemType: 'notification',
        title: notif.title,
        subtitle: notif.body,
        publicReference: `NTF-${notif.id.slice(-4)}`,
        itemData: notif,
        userId,
        actorName: 'User',
        onExecuteDeleteStoreAction: () => {
          get().loadNotifications(userId);
        },
      });

      TrashArchiveService.softDelete({
        userId,
        itemType: 'notification',
        itemId: notif.id,
        publicReference: `NTF-${notif.id.slice(-4)}`,
        details: { title: notif.title },
      });
    }

    NotificationService.deleteNotification(notificationId);
    get().loadNotifications(userId);
  },

  sendNotification: (params) => {
    NotificationService.createNotification(params);
    get().loadNotifications(params.receiverId);
  },
}));

