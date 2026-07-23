import { create } from 'zustand';
import { Conversation, ConversationType } from '../types/communication';
import { ConversationService } from '../services/ConversationService';
import { Role } from '../../../types';
import { useTrashArchiveStore } from '../../../stores/trashArchiveStore';
import { TrashArchiveService } from '../../../services/backend/TrashArchiveService';

interface ConversationState {
  conversations: Conversation[];
  activeConversationId: string | null;
  searchQuery: string;

  loadConversations: (userId: string, role: Role) => void;
  setActiveConversationId: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
  createConversation: (params: {
    type: ConversationType;
    title: string;
    createdBy: string;
    members: { userId: string; fullName: string; role: Role }[];
    relatedEntityType?: 'DELIVERY' | 'SHOP' | 'RIDER' | 'SYSTEM';
    relatedEntityId?: string;
  }) => Conversation;
  togglePin: (id: string, userId: string, role: Role) => void;
  toggleArchive: (id: string, userId: string, role: Role) => void;
  deleteConversation: (id: string, userId: string, role: Role) => void;
}

export const useConversationStore = create<ConversationState>((set, get) => ({
  conversations: [],
  activeConversationId: null,
  searchQuery: '',

  loadConversations: (userId, role) => {
    const list = ConversationService.getConversationsForUser(userId, role);
    set({ conversations: list });
  },

  setActiveConversationId: (id) => set({ activeConversationId: id }),
  setSearchQuery: (query) => set({ searchQuery: query }),

  createConversation: (params) => {
    const conv = ConversationService.createConversation(params);
    set({ activeConversationId: conv.id });
    return conv;
  },

  togglePin: (id, userId, role) => {
    ConversationService.togglePin(id);
    get().loadConversations(userId, role);
  },

  toggleArchive: (id, userId, role) => {
    const conv = get().conversations.find((c) => c.id === id);
    if (conv) {
      if (!conv.isArchived) {
        useTrashArchiveStore.getState().archiveItem({
          itemId: conv.id,
          itemType: 'conversation',
          title: conv.title,
          subtitle: `Chat with ${conv.members.map((m) => m.fullName).join(', ')}`,
          publicReference: `CHAT-${conv.id.slice(-4)}`,
          itemData: conv,
          userId,
          actorName: role,
          onExecuteArchiveStoreAction: () => {
            get().loadConversations(userId, role);
          },
        });
        TrashArchiveService.archiveItem({
          userId,
          itemType: 'conversation',
          itemId: conv.id,
          publicReference: `CHAT-${conv.id.slice(-4)}`,
          details: { title: conv.title },
        });
      }
    }
    ConversationService.toggleArchive(id);
    get().loadConversations(userId, role);
  },

  deleteConversation: (id, userId, role) => {
    const conv = get().conversations.find((c) => c.id === id);
    if (conv) {
      useTrashArchiveStore.getState().softDeleteItem({
        itemId: conv.id,
        itemType: 'conversation',
        title: conv.title,
        subtitle: `Chat with ${conv.members.map((m) => m.fullName).join(', ')}`,
        publicReference: `CHAT-${conv.id.slice(-4)}`,
        itemData: conv,
        userId,
        actorName: role,
        onExecuteDeleteStoreAction: () => {
          get().loadConversations(userId, role);
        },
      });

      TrashArchiveService.softDelete({
        userId,
        itemType: 'conversation',
        itemId: conv.id,
        publicReference: `CHAT-${conv.id.slice(-4)}`,
        details: { title: conv.title },
      });
    }

    ConversationService.deleteConversation(id);
    if (get().activeConversationId === id) {
      set({ activeConversationId: null });
    }
    get().loadConversations(userId, role);
  },
}));

