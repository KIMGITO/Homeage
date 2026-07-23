import { create } from 'zustand';
import { Message, MessageAttachment, MessageType } from '../types/communication';
import { MessagingService } from '../services/MessagingService';
import { Role } from '../../../types';
import { useTrashArchiveStore } from '../../../stores/trashArchiveStore';
import { TrashArchiveService } from '../../../services/backend/TrashArchiveService';

interface ChatState {
  messagesByConversation: Record<string, Message[]>;
  replyingToMessage: Message | null;
  isSending: boolean;
  offlineQueue: Message[];

  loadMessages: (conversationId: string) => void;
  setReplyingToMessage: (msg: Message | null) => void;
  sendMessage: (params: {
    conversationId: string;
    senderId: string;
    senderName: string;
    senderRole: Role;
    content: string;
    type?: MessageType;
    attachments?: MessageAttachment[];
  }) => void;
  editMessage: (conversationId: string, messageId: string, content: string) => void;
  deleteMessage: (conversationId: string, messageId: string, currentUserId?: string) => void;
  restoreMessage: (conversationId: string, message: Message) => void;
  markAsRead: (conversationId: string, userId: string) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messagesByConversation: {},
  replyingToMessage: null,
  isSending: false,
  offlineQueue: [],

  loadMessages: (conversationId) => {
    const list = MessagingService.getMessages(conversationId);
    set((state) => ({
      messagesByConversation: {
        ...state.messagesByConversation,
        [conversationId]: list,
      },
    }));
  },

  setReplyingToMessage: (msg) => set({ replyingToMessage: msg }),

  sendMessage: (params) => {
    const replyTo = get().replyingToMessage;
    MessagingService.sendMessage({
      ...params,
      replyToMessageId: replyTo?.id,
      replyToPreview: replyTo ? `${replyTo.senderName}: ${replyTo.content.substring(0, 40)}` : undefined,
    });

    get().loadMessages(params.conversationId);
    set({ replyingToMessage: null });
  },

  editMessage: (conversationId, messageId, content) => {
    MessagingService.editMessage(conversationId, messageId, content);
    get().loadMessages(conversationId);
  },

  deleteMessage: (conversationId, messageId, currentUserId = 'USR-CURRENT') => {
    const currentMessages = get().messagesByConversation[conversationId] || [];
    const messageToDelete = currentMessages.find((m) => m.id === messageId);

    // Call MessagingService to soft-delete
    MessagingService.deleteMessage(conversationId, messageId);

    if (messageToDelete) {
      // Add to trash store and create undo entry
      useTrashArchiveStore.getState().softDeleteItem({
        itemId: messageId,
        itemType: 'conversation',
        title: messageToDelete.content ? `"${messageToDelete.content.slice(0, 30)}..."` : 'Message',
        subtitle: `By ${messageToDelete.senderName}`,
        publicReference: `MSG-${messageId.slice(-4)}`,
        itemData: { ...messageToDelete, conversationId },
        userId: currentUserId,
        actorName: messageToDelete.senderName,
        onExecuteDeleteStoreAction: () => {
          get().loadMessages(conversationId);
        },
      });

      // Call simulated Edge function
      TrashArchiveService.softDelete({
        userId: currentUserId,
        itemType: 'message',
        itemId: messageId,
        publicReference: `MSG-${messageId.slice(-4)}`,
        details: { conversationId },
      });
    }

    get().loadMessages(conversationId);
  },

  restoreMessage: (conversationId, message) => {
    MessagingService.restoreMessage(conversationId, message);
    get().loadMessages(conversationId);
  },

  markAsRead: (conversationId, userId) => {
    MessagingService.markMessagesAsRead(conversationId, userId);
    get().loadMessages(conversationId);
  },
}));

