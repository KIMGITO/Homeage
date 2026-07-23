import { UserPresence, UserPresenceStatus } from '../types/communication';
import { Role } from '../../../types';

class PresenceServiceClass {
  private presenceMap: Map<string, UserPresence> = new Map();
  private typingMap: Map<string, Set<string>> = new Map(); // conversationId -> set of userIds
  private listeners: (() => void)[] = [];

  constructor() {
    // Seed initial active users
    this.setPresence('usr-dispatcher-1', 'ONLINE', 'DISPATCHER');
    this.setPresence('rider-1', 'ONLINE', 'RIDER');
    this.setPresence('rider-2', 'BUSY', 'RIDER');
    this.setPresence('rider-3', 'OFFLINE', 'RIDER');
    this.setPresence('shop-1', 'ONLINE', 'SHOP');
    this.setPresence('shop-2', 'AWAY', 'SHOP');
  }

  subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  setPresence(userId: string, status: UserPresenceStatus, currentRole?: Role) {
    this.presenceMap.set(userId, {
      userId,
      status,
      lastSeen: new Date().toISOString(),
      currentRole,
    });
    this.notify();
  }

  getPresence(userId: string): UserPresence {
    return (
      this.presenceMap.get(userId) || {
        userId,
        status: 'OFFLINE',
        lastSeen: new Date().toISOString(),
      }
    );
  }

  startTyping(conversationId: string, userId: string) {
    if (!this.typingMap.has(conversationId)) {
      this.typingMap.set(conversationId, new Set());
    }
    this.typingMap.get(conversationId)?.add(userId);
    this.notify();
  }

  stopTyping(conversationId: string, userId: string) {
    if (this.typingMap.has(conversationId)) {
      this.typingMap.get(conversationId)?.delete(userId);
      this.notify();
    }
  }

  getTypingUsers(conversationId: string, currentUserId: string): string[] {
    const set = this.typingMap.get(conversationId);
    if (!set) return [];
    return Array.from(set).filter((id) => id !== currentUserId);
  }
}

export const PresenceService = new PresenceServiceClass();
