import { Message, MessageAttachment, MessageType } from '../types/communication';
import { ConversationService } from './ConversationService';
import { NotificationService } from './NotificationService';
import { Role } from '../../../types';

const MESSAGES_STORAGE_KEY = 'homage_messages_v1';

const INITIAL_MESSAGES: Record<string, Message[]> = {
  'conv-disp-rider1': [
    {
      id: 'm1',
      conversationId: 'conv-disp-rider1',
      senderId: 'usr-dispatcher-1',
      senderName: 'Central Dispatcher',
      senderRole: 'DISPATCHER',
      content: 'Alex, please proceed to Kilimani for delivery DEL-9079 COD KES 7,000.',
      type: 'TEXT',
      status: 'READ',
      createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    },
    {
      id: 'm2',
      conversationId: 'conv-disp-rider1',
      senderId: 'rider-1',
      senderName: 'Kipchoge Alex',
      senderRole: 'RIDER',
      content: 'Picked up DEL-9079, heading to Kilimani now.',
      type: 'TEXT',
      status: 'DELIVERED',
      createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    },
  ],
  'conv-disp-shop1': [
    {
      id: 'm3',
      conversationId: 'conv-disp-shop1',
      senderId: 'shop-1',
      senderName: 'Nairobi Fashion Hub',
      senderRole: 'SHOP',
      content: 'Please assign a rider for parcel DEL-9081 urgently.',
      type: 'TEXT',
      status: 'READ',
      createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    },
  ],
  'conv-dispatch-group': [
    {
      id: 'm4',
      conversationId: 'conv-dispatch-group',
      senderId: 'usr-dispatcher-1',
      senderName: 'Central Dispatcher',
      senderRole: 'DISPATCHER',
      content: 'Heavy rain expected in Westlands area. Please exercise safety on motorbikes.',
      type: 'TEXT',
      status: 'DELIVERED',
      createdAt: new Date(Date.now() - 1000 * 3600 * 3).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 3600 * 3).toISOString(),
    },
  ],
};

class MessagingServiceClass {
  private messages: Record<string, Message[]> = {};

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const raw = localStorage.getItem(MESSAGES_STORAGE_KEY);
      if (raw) {
        this.messages = JSON.parse(raw);
      } else {
        this.messages = INITIAL_MESSAGES;
        this.saveToStorage();
      }
    } catch {
      this.messages = INITIAL_MESSAGES;
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(this.messages));
    } catch (e) {
      console.error('Failed to save messages', e);
    }
  }

  getMessages(conversationId: string): Message[] {
    return (this.messages[conversationId] || []).sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  }

  sendMessage(params: {
    conversationId: string;
    senderId: string;
    senderName: string;
    senderRole: Role;
    content: string;
    type?: MessageType;
    replyToMessageId?: string | null;
    replyToPreview?: string | null;
    attachments?: MessageAttachment[];
  }): Message {
    const newMessage: Message = {
      id: `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      conversationId: params.conversationId,
      senderId: params.senderId,
      senderName: params.senderName,
      senderRole: params.senderRole,
      content: params.content,
      type: params.type || 'TEXT',
      replyToMessageId: params.replyToMessageId,
      replyToPreview: params.replyToPreview,
      attachments: params.attachments || [],
      status: 'SENT',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (!this.messages[params.conversationId]) {
      this.messages[params.conversationId] = [];
    }

    this.messages[params.conversationId].push(newMessage);
    this.saveToStorage();

    // Update conversation metadata
    ConversationService.updateLastMessage(params.conversationId, params.content, params.senderId);

    // Notify non-sender conversation members
    const conv = ConversationService.getConversationById(params.conversationId);
    if (conv) {
      conv.memberIds.forEach((receiverId) => {
        if (receiverId !== params.senderId) {
          NotificationService.createNotification({
            receiverId,
            senderId: params.senderId,
            senderName: params.senderName,
            title: `💬 ${params.senderName}`,
            body: params.content,
            type: 'MESSAGE_RECEIVED',
            deepLink: `#chat-${params.conversationId}`,
            metadata: { conversationId: params.conversationId },
          });
        }
      });
    }

    return newMessage;
  }

  editMessage(conversationId: string, messageId: string, newContent: string) {
    if (this.messages[conversationId]) {
      this.messages[conversationId] = this.messages[conversationId].map((m) =>
        m.id === messageId
          ? { ...m, content: newContent, isEdited: true, updatedAt: new Date().toISOString() }
          : m
      );
      this.saveToStorage();
    }
  }

  deleteMessage(conversationId: string, messageId: string) {
    if (this.messages[conversationId]) {
      this.messages[conversationId] = this.messages[conversationId].filter((m) => m.id !== messageId);
      this.saveToStorage();
    }
  }

  restoreMessage(conversationId: string, message: Message) {
    if (!this.messages[conversationId]) {
      this.messages[conversationId] = [];
    }
    const exists = this.messages[conversationId].some((m) => m.id === message.id);
    if (!exists) {
      const restored = { ...message, isDeleted: false };
      delete (restored as any).deleted_at;
      delete (restored as any).deletedAt;
      this.messages[conversationId].push(restored);
      this.saveToStorage();
    }
  }

  markMessagesAsRead(conversationId: string, userId: string) {
    if (this.messages[conversationId]) {
      this.messages[conversationId] = this.messages[conversationId].map((m) =>
        m.senderId !== userId ? { ...m, status: 'READ' as const } : m
      );
      this.saveToStorage();
      ConversationService.resetUnreadCount(conversationId, userId);
    }
  }
}

export const MessagingService = new MessagingServiceClass();
