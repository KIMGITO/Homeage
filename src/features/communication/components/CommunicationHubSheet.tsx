import React, { useState, useMemo, useEffect } from 'react';
import { BottomSheet } from '../../../components/mobile/BottomSheet';
import { useAuthStore } from '../../../stores/authStore';
import { useConversationStore } from '../stores/conversationStore';
import { useNotificationStore } from '../stores/notificationStore';
import { ConversationCard } from './ConversationCard';
import { NotificationCenterSheet } from './NotificationCenterSheet';
import { NotificationSettings } from './NotificationSettings';
import { ChatWindow } from './ChatWindow';
import { RecipientSelector } from './RecipientSelector';
import { MessageComposer } from './MessageComposer';
import { UserProfile } from '../../auth/types/auth';
import { MessageSquare, Bell, Settings, Plus, Pin, Archive } from 'lucide-react';
import { AppSearchInput } from '../../../components/inputs';

interface CommunicationHubSheetProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'MESSAGES' | 'NOTIFICATIONS' | 'SETTINGS';
}

type MessageSubView = 'LIST' | 'RECIPIENTS' | 'COMPOSER' | 'CHAT';

export const CommunicationHubSheet: React.FC<CommunicationHubSheetProps> = ({
  isOpen,
  onClose,
  initialTab = 'MESSAGES',
}) => {
  const { currentUser, currentRole } = useAuthStore();
  const userId = currentUser?.id || 'usr-guest';

  const [activeTab, setActiveTab] = useState<'MESSAGES' | 'NOTIFICATIONS' | 'SETTINGS'>(initialTab);
  const [subView, setSubView] = useState<MessageSubView>('LIST');
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);

  const [selectedSingleRecipient, setSelectedSingleRecipient] = useState<UserProfile | null>(null);
  const [selectedBulkRecipients, setSelectedBulkRecipients] = useState<UserProfile[]>([]);
  const [selectedBulkLabel, setSelectedBulkLabel] = useState<string>('');

  const [chatSearchQuery, setChatSearchQuery] = useState('');
  const [showArchivedOnly, setShowArchivedOnly] = useState(false);

  const { conversations, loadConversations } = useConversationStore();
  const { unreadCount } = useNotificationStore();

  useEffect(() => {
    if (isOpen) {
      loadConversations(userId, currentRole);
    }
  }, [isOpen, userId, currentRole, loadConversations]);

  // Filter conversations by search and archive state
  const filteredConversations = useMemo(() => {
    return conversations.filter((c) => {
      const matchesArchive = showArchivedOnly ? Boolean(c.isArchived) : !c.isArchived;

      const q = chatSearchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        (c.lastMessageText && c.lastMessageText.toLowerCase().includes(q));

      return matchesArchive && matchesSearch;
    });
  }, [conversations, showArchivedOnly, chatSearchQuery]);

  // Separate pinned and unpinned
  const pinnedConversations = useMemo(
    () => filteredConversations.filter((c) => c.isPinned),
    [filteredConversations]
  );
  const unpinnedConversations = useMemo(
    () => filteredConversations.filter((c) => !c.isPinned),
    [filteredConversations]
  );

  const handleSelectSingleRecipient = (user: UserProfile) => {
    setSelectedSingleRecipient(user);
    setSelectedBulkRecipients([]);
    setSelectedBulkLabel('');
    setSubView('COMPOSER');
  };

  const handleSelectBulkRecipients = (users: UserProfile[], label: string) => {
    setSelectedSingleRecipient(null);
    setSelectedBulkRecipients(users);
    setSelectedBulkLabel(label);
    setSubView('COMPOSER');
  };

  const handleOpenConversation = (convId: string) => {
    setSelectedConversationId(convId);
    setSubView('CHAT');
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Communication Hub">
      <div className="h-[75vh] flex flex-col">
        {subView === 'CHAT' && selectedConversationId ? (
          <ChatWindow
            conversationId={selectedConversationId}
            onBack={() => {
              setSelectedConversationId(null);
              setSubView('LIST');
            }}
          />
        ) : subView === 'RECIPIENTS' ? (
          <RecipientSelector
            onBack={() => setSubView('LIST')}
            onSelectRecipient={handleSelectSingleRecipient}
            onSelectBulkRecipients={handleSelectBulkRecipients}
          />
        ) : subView === 'COMPOSER' ? (
          <MessageComposer
            recipient={selectedSingleRecipient}
            bulkRecipients={selectedBulkRecipients}
            bulkLabel={selectedBulkLabel}
            onBack={() => setSubView('RECIPIENTS')}
            onMessageSent={(convId) => {
              setSelectedConversationId(convId);
              setSubView('CHAT');
            }}
          />
        ) : (
          <>
            {/* Top Navigation Tabs */}
            <div className="flex items-center p-1 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-main)] mb-3 shrink-0">
              <button
                onClick={() => {
                  setActiveTab('MESSAGES');
                  setSubView('LIST');
                }}
                className={`flex-1 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all ${
                  activeTab === 'MESSAGES'
                    ? 'bg-[var(--brand-primary)] text-white shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                Messages
              </button>

              <button
                onClick={() => setActiveTab('NOTIFICATIONS')}
                className={`flex-1 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 relative transition-all ${
                  activeTab === 'NOTIFICATIONS'
                    ? 'bg-[var(--brand-primary)] text-white shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                <Bell className="w-4 h-4" />
                Notifications
                {unreadCount > 0 && (
                  <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-2 right-4 animate-pulse" />
                )}
              </button>

              <button
                onClick={() => setActiveTab('SETTINGS')}
                className={`flex-1 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all ${
                  activeTab === 'SETTINGS'
                    ? 'bg-[var(--brand-primary)] text-white shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                <Settings className="w-4 h-4" />
                Settings
              </button>
            </div>

            {/* Tab Views */}
            <div className="flex-1 overflow-y-auto">
              {activeTab === 'MESSAGES' && (
                <div className="space-y-3">
                  {/* Action Header */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--text-main)]">
                      {showArchivedOnly ? 'Archived Chats' : 'Recent Chats'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setShowArchivedOnly(!showArchivedOnly)}
                        className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold flex items-center gap-1 border transition-all ${
                          showArchivedOnly
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                            : 'bg-[var(--bg-card)] border-[var(--border-main)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                        }`}
                      >
                        <Archive className="w-3 h-3" />
                        {showArchivedOnly ? 'Active Chats' : 'Archived'}
                      </button>

                      <button
                        onClick={() => setSubView('RECIPIENTS')}
                        className="px-2.5 py-1 rounded-xl bg-[var(--brand-primary)] text-white text-[10px] font-extrabold flex items-center gap-1 hover:brightness-110 active:scale-95 transition-all shadow-xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        New Message
                      </button>
                    </div>
                  </div>

                  {/* Conversation Search Bar */}
                  <AppSearchInput
                    value={chatSearchQuery}
                    onChange={(e) => setChatSearchQuery(e.target.value)}
                    placeholder="Search conversations..."
                    onClear={() => setChatSearchQuery('')}
                    variant="filled"
                  />

                  {/* Conversation List */}
                  {filteredConversations.length === 0 ? (
                    <div className="py-12 text-center text-xs text-[var(--text-muted)] font-mono">
                      {showArchivedOnly
                        ? 'No archived conversations.'
                        : 'No active conversations. Tap "New Message" to start.'}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {/* Pinned Section */}
                      {pinnedConversations.length > 0 && (
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-extrabold text-amber-500 flex items-center gap-1 uppercase tracking-wider">
                            <Pin className="w-3 h-3 fill-amber-500" />
                            Pinned Chats ({pinnedConversations.length})
                          </span>
                          <div className="space-y-1.5">
                            {pinnedConversations.map((conv) => (
                              <ConversationCard
                                key={conv.id}
                                conversation={conv}
                                isActive={selectedConversationId === conv.id}
                                onClick={() => handleOpenConversation(conv.id)}
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Unpinned / All Chats */}
                      {unpinnedConversations.length > 0 && (
                        <div className="space-y-1.5">
                          {pinnedConversations.length > 0 && (
                            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                              All Messages
                            </span>
                          )}
                          <div className="space-y-1.5">
                            {unpinnedConversations.map((conv) => (
                              <ConversationCard
                                key={conv.id}
                                conversation={conv}
                                isActive={selectedConversationId === conv.id}
                                onClick={() => handleOpenConversation(conv.id)}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'NOTIFICATIONS' && <NotificationCenterSheet />}

              {activeTab === 'SETTINGS' && <NotificationSettings />}
            </div>
          </>
        )}
      </div>
    </BottomSheet>
  );
};
