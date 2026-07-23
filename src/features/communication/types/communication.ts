import { Role } from '../../../types';

export type NotificationType =
  | 'NEW_DELIVERY'
  | 'DELIVERY_ASSIGNED'
  | 'DELIVERY_COMPLETED'
  | 'DELIVERY_FAILED'
  | 'WALLET_UPDATED'
  | 'BONUS_AWARDED'
  | 'MESSAGE_RECEIVED'
  | 'ACCOUNT_APPROVED'
  | 'ACCOUNT_SUSPENDED'
  | 'SYSTEM_ALERT'
  | 'ANNOUNCEMENT';

export type NotificationPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

export interface AppNotification {
  id: string;
  receiverId: string;
  senderId?: string | null;
  senderName?: string;
  title: string;
  body: string;
  icon?: string;
  image?: string;
  type: NotificationType;
  priority: NotificationPriority;
  deepLink?: string | null;
  metadata?: Record<string, any>;
  createdAt: string;
  readAt?: string | null;
  archivedAt?: string | null;
}

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface ToastNotification {
  id: string;
  title: string;
  message: string;
  variant: ToastVariant;
  actionLabel?: string;
  onAction?: () => void;
  autoDismissMs?: number;
  icon?: string;
}

export interface CategoryPreference {
  enabled: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  popupEnabled: boolean;
  soundTone: string;
}

export interface NotificationPreferences {
  userId: string;
  masterEnabled: boolean;
  messagesEnabled: boolean;
  deliveriesEnabled: boolean;
  walletEnabled: boolean;
  bonusesEnabled: boolean;
  systemAlertsEnabled: boolean;
  announcementsEnabled: boolean;
  marketingEnabled: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
  inAppNotifications: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart: string; // e.g. "22:00"
  quietHoursEnd: string; // e.g. "07:00"
  doNotDisturb: boolean;

  // Detailed Category Specific Customizations
  categorySettings?: Record<string, CategoryPreference>;
}

export interface DeviceToken {
  id: string;
  userId: string;
  token: string;
  platform: 'ios' | 'android' | 'web';
  deviceModel?: string;
  osVersion?: string;
  appVersion?: string;
  isActive: boolean;
  lastUsedAt: string;
}

export type ConversationType = 'DIRECT' | 'GROUP' | 'DISPATCH_HUB';

export interface ConversationMember {
  userId: string;
  fullName: string;
  role: Role;
  avatar?: string;
  unreadCount: number;
  lastReadAt?: string;
  muted?: boolean;
}

export interface Conversation {
  id: string;
  type: ConversationType;
  title: string;
  createdBy: string;
  memberIds: string[];
  members: ConversationMember[];
  lastMessageAt: string;
  lastMessageText: string;
  relatedEntityType?: 'DELIVERY' | 'SHOP' | 'RIDER' | 'SYSTEM';
  relatedEntityId?: string;
  avatar?: string;
  isPinned?: boolean;
  isArchived?: boolean;
  unreadCount?: number;
  createdAt: string;
  updatedAt: string;
}

export type MessageType = 'TEXT' | 'IMAGE' | 'DOCUMENT' | 'SYSTEM' | 'DELIVERY_UPDATE';
export type MessageDeliveryStatus = 'SENDING' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED';

export interface MessageAttachment {
  id: string;
  fileName: string;
  fileUrl: string;
  fileType: 'IMAGE' | 'PDF' | 'DOCUMENT' | 'OTHER';
  fileSize: number; // in bytes
  mimeType?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRole: Role;
  senderAvatar?: string;
  content: string;
  type: MessageType;
  replyToMessageId?: string | null;
  replyToPreview?: string | null;
  attachments?: MessageAttachment[];
  isEdited?: boolean;
  isDeleted?: boolean;
  status: MessageDeliveryStatus;
  createdAt: string;
  updatedAt: string;
}

export type UserPresenceStatus = 'ONLINE' | 'OFFLINE' | 'AWAY' | 'BUSY';

export interface UserPresence {
  userId: string;
  status: UserPresenceStatus;
  lastSeen: string;
  currentRole?: Role;
}

export interface TypingStatus {
  conversationId: string;
  userId: string;
  userName: string;
  isTyping: boolean;
}
