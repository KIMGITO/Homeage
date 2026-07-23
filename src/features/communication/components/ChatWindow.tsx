import React, { useEffect, useRef } from 'react';
import { useChatStore } from '../stores/chatStore';
import { useConversationStore } from '../stores/conversationStore';
import { usePresenceStore } from '../stores/presenceStore';
import { useAuthStore } from '../../../stores/authStore';
import { MessageBubble } from './MessageBubble';
import { ChatInput } from './ChatInput';
import { TypingIndicator } from './TypingIndicator';
import { OnlineIndicator } from './OnlineIndicator';
import { ArrowLeft, Search, Phone, Video } from 'lucide-react';

interface ChatWindowProps {
  conversationId: string;
  onBack: () => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ conversationId, onBack }) => {
  const { currentUser, currentRole } = useAuthStore();
  const currentUserId = currentUser?.id || 'usr-guest';
  const currentUserName = currentUser?.fullName || 'User';

  const { conversations } = useConversationStore();
  const conversation = conversations.find((c) => c.id === conversationId);

  const { messagesByConversation, replyingToMessage, loadMessages, sendMessage, markAsRead, setReplyingToMessage, deleteMessage } = useChatStore();
  const messages = messagesByConversation[conversationId] || [];

  const { getUserPresence, startTyping, stopTyping, getTypingUsers } = usePresenceStore();
  const typingUsers = getTypingUsers(conversationId, currentUserId);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadMessages(conversationId);
    markAsRead(conversationId, currentUserId);
  }, [conversationId, currentUserId, loadMessages, markAsRead]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, typingUsers.length]);

  if (!conversation) return null;

  const otherMember = conversation.members.find((m) => m.userId !== currentUserId) || conversation.members[0];
  const presence = getUserPresence(otherMember?.userId || '');

  return (
    <div className="flex flex-col h-full bg-[var(--bg-app)] text-[var(--text-main)] overflow-hidden">
      {/* Header */}
      <div className="p-3.5 bg-[var(--bg-surface)] border-b border-[var(--border-main)] flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-1.5 rounded-xl hover:bg-[var(--bg-card-hover)] text-[var(--text-main)] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold text-[var(--text-main)]">{conversation.title}</h3>
              {conversation.type === 'DIRECT' && <OnlineIndicator status={presence.status} size="sm" />}
            </div>
            <p className="text-[10px] text-[var(--text-muted)] font-mono">
              {conversation.type === 'DIRECT' ? `${otherMember.role} • ${presence.status.toLowerCase()}` : `${conversation.members.length} members`}
            </p>
          </div>
        </div>
      </div>

      {/* Messages Scroll View */}
      <div className="flex-1 p-3.5 overflow-y-auto space-y-1">
        {messages.length === 0 ? (
          <div className="py-12 text-center text-xs text-[var(--text-muted)] font-mono">
            No messages yet. Send a greeting to start chatting.
          </div>
        ) : (
          messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isCurrentUser={msg.senderId === currentUserId}
              onReply={(m) => setReplyingToMessage(m)}
              onDelete={(m) => deleteMessage(conversationId, m.id)}
            />
          ))
        )}

        {typingUsers.length > 0 && <TypingIndicator typingUsers={typingUsers} />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Footer */}
      <ChatInput
        replyingTo={replyingToMessage}
        onCancelReply={() => setReplyingToMessage(null)}
        onSendMessage={(content, attachments) => {
          sendMessage({
            conversationId,
            senderId: currentUserId,
            senderName: currentUserName,
            senderRole: currentRole,
            content,
            attachments,
          });
        }}
        onTypingStart={() => startTyping(conversationId, currentUserId)}
        onTypingStop={() => stopTyping(conversationId, currentUserId)}
      />
    </div>
  );
};
