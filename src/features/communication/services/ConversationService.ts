import { Conversation, ConversationType } from '../types/communication';
import { Role } from '../../../types';

const CONVERSATIONS_STORAGE_KEY = 'homage_conversations_v1';

const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-disp-rider1',
    type: 'DIRECT',
    title: 'Kipchoge Alex (Rider)',
    createdBy: 'usr-dispatcher-1',
    memberIds: ['usr-dispatcher-1', 'rider-1'],
    members: [
      { userId: 'usr-dispatcher-1', fullName: 'Central Dispatcher', role: 'DISPATCHER', unreadCount: 0 },
      { userId: 'rider-1', fullName: 'Kipchoge Alex', role: 'RIDER', unreadCount: 1 },
    ],
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    lastMessageText: 'Picked up DEL-9079, heading to Kilimani now.',
    relatedEntityType: 'RIDER',
    relatedEntityId: 'rider-1',
    createdAt: new Date(Date.now() - 1000 * 3600 * 24).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  },
  {
    id: 'conv-disp-shop1',
    type: 'DIRECT',
    title: 'Nairobi Fashion Hub (Shop)',
    createdBy: 'shop-1',
    memberIds: ['usr-dispatcher-1', 'shop-1'],
    members: [
      { userId: 'usr-dispatcher-1', fullName: 'Central Dispatcher', role: 'DISPATCHER', unreadCount: 0 },
      { userId: 'shop-1', fullName: 'Nairobi Fashion Hub', role: 'SHOP', unreadCount: 0 },
    ],
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    lastMessageText: 'Please assign a rider for parcel DEL-9081 urgently.',
    relatedEntityType: 'SHOP',
    relatedEntityId: 'shop-1',
    createdAt: new Date(Date.now() - 1000 * 3600 * 48).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
  {
    id: 'conv-dispatch-group',
    type: 'GROUP',
    title: '📢 Central Dispatch & Field Announcements',
    createdBy: 'usr-dispatcher-1',
    memberIds: ['usr-dispatcher-1', 'rider-1', 'rider-2', 'rider-3', 'shop-1', 'shop-2', 'shop-3'],
    members: [
      { userId: 'usr-dispatcher-1', fullName: 'Central Dispatcher', role: 'DISPATCHER', unreadCount: 0 },
      { userId: 'rider-1', fullName: 'Kipchoge Alex', role: 'RIDER', unreadCount: 0 },
      { userId: 'shop-1', fullName: 'Nairobi Fashion Hub', role: 'SHOP', unreadCount: 0 },
    ],
    lastMessageAt: new Date(Date.now() - 1000 * 3600 * 3).toISOString(),
    lastMessageText: 'Heavy rain expected in Westlands area. Please exercise safety on motorbikes.',
    relatedEntityType: 'SYSTEM',
    createdAt: new Date(Date.now() - 1000 * 3600 * 100).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 3600 * 3).toISOString(),
  },
];

class ConversationServiceClass {
  private conversations: Conversation[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const raw = localStorage.getItem(CONVERSATIONS_STORAGE_KEY);
      if (raw) {
        this.conversations = JSON.parse(raw);
      } else {
        this.conversations = INITIAL_CONVERSATIONS;
        this.saveToStorage();
      }
    } catch {
      this.conversations = INITIAL_CONVERSATIONS;
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(CONVERSATIONS_STORAGE_KEY, JSON.stringify(this.conversations));
    } catch (e) {
      console.error('Failed to save conversations', e);
    }
  }

  getConversationsForUser(userId: string, role: Role): Conversation[] {
    return this.conversations
      .filter((c) => role === 'DISPATCHER' || c.memberIds.includes(userId))
      .sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime());
  }

  getConversationById(id: string): Conversation | undefined {
    return this.conversations.find((c) => c.id === id);
  }

  createConversation(params: {
    type: ConversationType;
    title: string;
    createdBy: string;
    members: { userId: string; fullName: string; role: Role }[];
    relatedEntityType?: 'DELIVERY' | 'SHOP' | 'RIDER' | 'SYSTEM';
    relatedEntityId?: string;
  }): Conversation {
    const existing = this.conversations.find((c) => {
      if (params.type === 'DIRECT' && c.type === 'DIRECT') {
        const ids = params.members.map((m) => m.userId);
        return ids.every((id) => c.memberIds.includes(id)) && c.memberIds.length === ids.length;
      }
      return false;
    });

    if (existing) return existing;

    const newConversation: Conversation = {
      id: `conv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type: params.type,
      title: params.title,
      createdBy: params.createdBy,
      memberIds: params.members.map((m) => m.userId),
      members: params.members.map((m) => ({
        userId: m.userId,
        fullName: m.fullName,
        role: m.role,
        unreadCount: 0,
      })),
      lastMessageAt: new Date().toISOString(),
      lastMessageText: 'Conversation started',
      relatedEntityType: params.relatedEntityType,
      relatedEntityId: params.relatedEntityId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.conversations.unshift(newConversation);
    this.saveToStorage();
    return newConversation;
  }

  updateLastMessage(conversationId: string, messageText: string, senderId: string) {
    this.conversations = this.conversations.map((c) => {
      if (c.id !== conversationId) return c;
      const updatedMembers = c.members.map((m) =>
        m.userId !== senderId ? { ...m, unreadCount: m.unreadCount + 1 } : m
      );

      return {
        ...c,
        lastMessageText: messageText,
        lastMessageAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        members: updatedMembers,
      };
    });
    this.saveToStorage();
  }

  resetUnreadCount(conversationId: string, userId: string) {
    this.conversations = this.conversations.map((c) => {
      if (c.id !== conversationId) return c;
      const updatedMembers = c.members.map((m) =>
        m.userId === userId ? { ...m, unreadCount: 0, lastReadAt: new Date().toISOString() } : m
      );

      return { ...c, members: updatedMembers };
    });
    this.saveToStorage();
  }

  togglePin(conversationId: string) {
    this.conversations = this.conversations.map((c) =>
      c.id === conversationId ? { ...c, isPinned: !c.isPinned } : c
    );
    this.saveToStorage();
  }

  toggleArchive(conversationId: string) {
    this.conversations = this.conversations.map((c) =>
      c.id === conversationId ? { ...c, isArchived: !c.isArchived } : c
    );
    this.saveToStorage();
  }

  deleteConversation(conversationId: string) {
    this.conversations = this.conversations.filter((c) => c.id !== conversationId);
    this.saveToStorage();
  }

  restoreConversation(conv: Conversation) {
    const existingIndex = this.conversations.findIndex((c) => c.id === conv.id);
    const restored = { ...conv, isArchived: false, isDeleted: false };
    delete (restored as any).deleted_at;
    delete (restored as any).deletedAt;
    delete (restored as any).archived_at;
    delete (restored as any).archivedAt;

    if (existingIndex >= 0) {
      this.conversations[existingIndex] = restored;
    } else {
      this.conversations.unshift(restored);
    }
    this.saveToStorage();
  }
}

export const ConversationService = new ConversationServiceClass();
