import { create } from 'zustand';
import { UserPresence, UserPresenceStatus } from '../types/communication';
import { PresenceService } from '../services/PresenceService';
import { Role } from '../../../types';

interface PresenceState {
  getUserPresence: (userId: string) => UserPresence;
  setPresence: (userId: string, status: UserPresenceStatus, role?: Role) => void;
  startTyping: (conversationId: string, userId: string) => void;
  stopTyping: (conversationId: string, userId: string) => void;
  getTypingUsers: (conversationId: string, currentUserId: string) => string[];
}

export const usePresenceStore = create<PresenceState>(() => {
  return {
    getUserPresence: (userId) => PresenceService.getPresence(userId),
    setPresence: (userId, status, role) => PresenceService.setPresence(userId, status, role),
    startTyping: (conversationId, userId) => PresenceService.startTyping(conversationId, userId),
    stopTyping: (conversationId, userId) => PresenceService.stopTyping(conversationId, userId),
    getTypingUsers: (conversationId, currentUserId) => PresenceService.getTypingUsers(conversationId, currentUserId),
  };
});
