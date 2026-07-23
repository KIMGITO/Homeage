import React, { useState } from 'react';
import { Conversation } from '../types/communication';
import { OnlineIndicator } from './OnlineIndicator';
import { UnreadBadge } from './UnreadBadge';
import { usePresenceStore } from '../stores/presenceStore';
import { useAuthStore } from '../../../stores/authStore';
import { useConversationStore } from '../stores/conversationStore';
import { AppSwipeable } from '../../../components/common/AppSwipeable';
import {
  Users,
  Compass,
  Bike,
  Store,
  Pin,
  Archive,
  Trash2,
  MoreVertical,
  Check,
} from 'lucide-react';

interface ConversationCardProps {
  conversation: Conversation;
  isActive: boolean;
  onClick: () => void;
}

export const ConversationCard: React.FC<ConversationCardProps> = ({
  conversation,
  isActive,
  onClick,
}) => {
  const { currentUser, currentRole } = useAuthStore();
  const currentUserId = currentUser?.id || '';
  const { getUserPresence, getTypingUsers } = usePresenceStore();
  const { togglePin, toggleArchive, deleteConversation } = useConversationStore();

  const [showMenu, setShowMenu] = useState(false);

  const otherMember =
    conversation.members.find((m) => m.userId !== currentUserId) || conversation.members[0];
  const presence = getUserPresence(otherMember?.userId || '');

  const memberUnread =
    conversation.members.find((m) => m.userId === currentUserId)?.unreadCount || 0;
  const typingUsers = getTypingUsers(conversation.id, currentUserId);

  const formattedTime = new Date(conversation.lastMessageAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const getRoleIcon = () => {
    if (conversation.type === 'GROUP') return Users;
    if (otherMember?.role === 'DISPATCHER') return Compass;
    if (otherMember?.role === 'RIDER') return Bike;
    return Store;
  };

  const getRoleBadgeStyle = (role?: string) => {
    if (conversation.type === 'GROUP') {
      return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20';
    }
    switch (role) {
      case 'RIDER':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
      case 'SHOP':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
      case 'DISPATCHER':
        return 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20';
      default:
        return 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20';
    }
  };

  const IconComponent = getRoleIcon();

  const handlePin = (e: React.MouseEvent) => {
    e.stopPropagation();
    togglePin(conversation.id, currentUserId, currentRole);
    setShowMenu(false);
  };

  const handleArchive = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    toggleArchive(conversation.id, currentUserId, currentRole);
    setShowMenu(false);
  };

  const handleDelete = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    deleteConversation(conversation.id, currentUserId, currentRole);
    setShowMenu(false);
  };

  return (
    <AppSwipeable
      onDelete={handleDelete}
      onArchive={handleArchive}
      className="my-1"
    >
      <div className="relative group">
        <div
          onClick={onClick}
          className={`w-full p-3 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
            isActive
              ? 'bg-[var(--brand-primary)]/10 border-[var(--brand-primary)]'
              : conversation.isPinned
              ? 'bg-amber-500/5 border-amber-500/30'
              : 'bg-[var(--bg-card)] border-[var(--border-main)] hover:bg-[var(--bg-card-hover)]'
          }`}
        >
          {/* Avatar Container with Role / Presence Dot */}
          <div className="relative shrink-0">
            <div className="w-11 h-11 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold text-sm">
              <IconComponent className="w-5 h-5" />
            </div>
            {conversation.type === 'DIRECT' && (
              <div className="absolute -bottom-0.5 -right-0.5">
                <OnlineIndicator status={presence.status} size="md" />
              </div>
            )}
          </div>

          {/* Conversation Meta */}
          <div className="flex-1 min-w-0 pr-1">
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <h4 className="text-xs font-bold text-[var(--text-main)] truncate">
                  {conversation.title}
                </h4>
                <span
                  className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded border shrink-0 ${getRoleBadgeStyle(
                    otherMember?.role
                  )}`}
                >
                  {conversation.type === 'GROUP' ? 'GROUP' : otherMember?.role || 'USER'}
                </span>
                {conversation.isPinned && (
                  <Pin className="w-3 h-3 text-amber-500 fill-amber-500 shrink-0" />
                )}
              </div>
              <span className="text-[10px] text-[var(--text-muted)] font-mono shrink-0">
                {formattedTime}
              </span>
            </div>

            <p className="text-[11px] text-[var(--text-muted)] mt-1 truncate leading-tight">
              {typingUsers.length > 0 ? (
                <span className="text-[var(--brand-primary)] font-semibold animate-pulse">Typing...</span>
              ) : (
                conversation.lastMessageText || 'No messages yet'
              )}
            </p>
          </div>

          {/* Right Actions / Unread Count */}
          <div className="flex items-center gap-1 shrink-0">
            <UnreadBadge count={memberUnread} />

            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-card-hover)]"
              title="Conversation options"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Menu Options Popover */}
        {showMenu && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute right-2 top-10 z-30 w-36 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] shadow-lg p-1 space-y-0.5 text-xs font-semibold"
          >
            <button
              onClick={handlePin}
              className="w-full px-2.5 py-1.5 rounded-lg text-left flex items-center gap-2 hover:bg-[var(--bg-card-hover)] text-[var(--text-main)]"
            >
              <Pin className="w-3.5 h-3.5 text-amber-500" />
              {conversation.isPinned ? 'Unpin' : 'Pin Chat'}
            </button>

            <button
              onClick={handleArchive}
              className="w-full px-2.5 py-1.5 rounded-lg text-left flex items-center gap-2 hover:bg-[var(--bg-card-hover)] text-[var(--text-main)]"
            >
              <Archive className="w-3.5 h-3.5 text-indigo-500" />
              {conversation.isArchived ? 'Unarchive' : 'Archive'}
            </button>

            <button
              onClick={handleDelete}
              className="w-full px-2.5 py-1.5 rounded-lg text-left flex items-center gap-2 hover:bg-rose-500/10 text-rose-500"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        )}
      </div>
    </AppSwipeable>
  );
};
