import React, { useState, useMemo } from 'react';
import { INITIAL_USERS } from '../../auth/services/authService';
import { UserProfile } from '../../auth/types/auth';
import { useConversationStore } from '../stores/conversationStore';
import { usePresenceStore } from '../stores/presenceStore';
import { useAuthStore } from '../../../stores/authStore';
import { Role } from '../../../types';
import { AppSearchInput } from '../../../components/inputs';
import {
  User,
  Users,
  Bike,
  Store,
  Compass,
  Check,
  CheckSquare,
  Square,
  MessageSquare,
  X,
  ArrowLeft,
  Clock,
  Send,
} from 'lucide-react';

export type RecipientFilterType = 'ALL' | 'RIDER' | 'SHOP' | 'DISPATCHER';

interface RecipientSelectorProps {
  onBack: () => void;
  onSelectRecipient: (user: UserProfile) => void;
  onSelectBulkRecipients: (users: UserProfile[], label: string) => void;
}

export const RecipientSelector: React.FC<RecipientSelectorProps> = ({
  onBack,
  onSelectRecipient,
  onSelectBulkRecipients,
}) => {
  const { currentUser, currentRole } = useAuthStore();
  const currentUserId = currentUser?.id || '';
  const { conversations } = useConversationStore();
  const { getUserPresence } = usePresenceStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<RecipientFilterType>('ALL');
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [selectedUserIds, setSelectedUserIds] = useState<Set<string>>(new Set());

  // Filter out current user from available users
  const availableUsers = useMemo(() => {
    return INITIAL_USERS.filter((u) => u.id !== currentUserId);
  }, [currentUserId]);

  // Filter users by role and search query
  const filteredUsers = useMemo(() => {
    return availableUsers.filter((user) => {
      const matchesRole =
        filterRole === 'ALL' ? true : user.role === filterRole;

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        user.fullName.toLowerCase().includes(q) ||
        user.phone.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q) ||
        (user.businessName && user.businessName.toLowerCase().includes(q));

      return matchesRole && matchesSearch;
    });
  }, [availableUsers, filterRole, searchQuery]);

  // Recent Conversations
  const recentConversations = useMemo(() => {
    return conversations.slice(0, 5);
  }, [conversations]);

  // Helper getters
  const riders = useMemo(() => availableUsers.filter((u) => u.role === 'RIDER'), [availableUsers]);
  const shops = useMemo(() => availableUsers.filter((u) => u.role === 'SHOP'), [availableUsers]);
  const dispatchers = useMemo(() => availableUsers.filter((u) => u.role === 'DISPATCHER'), [availableUsers]);

  // Bulk selection controls
  const isAllRidersSelected = riders.length > 0 && riders.every((r) => selectedUserIds.has(r.id));
  const isAllShopsSelected = shops.length > 0 && shops.every((s) => selectedUserIds.has(s.id));
  const isAllFilteredSelected =
    filteredUsers.length > 0 && filteredUsers.every((u) => selectedUserIds.has(u.id));

  const toggleSelectUser = (userId: string) => {
    const next = new Set(selectedUserIds);
    if (next.has(userId)) {
      next.delete(userId);
    } else {
      next.add(userId);
    }
    setSelectedUserIds(next);
  };

  const toggleSelectAllRole = (role: Role) => {
    const roleUsers = availableUsers.filter((u) => u.role === role);
    const allSelected = roleUsers.every((u) => selectedUserIds.has(u.id));
    const next = new Set(selectedUserIds);

    if (allSelected) {
      roleUsers.forEach((u) => next.delete(u.id));
    } else {
      roleUsers.forEach((u) => next.add(u.id));
    }
    setSelectedUserIds(next);
  };

  const toggleSelectAllFiltered = () => {
    const next = new Set(selectedUserIds);
    if (isAllFilteredSelected) {
      filteredUsers.forEach((u) => next.delete(u.id));
    } else {
      filteredUsers.forEach((u) => next.add(u.id));
    }
    setSelectedUserIds(next);
  };

  const selectedUsersList = useMemo(() => {
    return availableUsers.filter((u) => selectedUserIds.has(u.id));
  }, [availableUsers, selectedUserIds]);

  const selectedSummaryText = useMemo(() => {
    const count = selectedUsersList.length;
    if (count === 0) return 'No recipients selected';
    if (isAllRidersSelected && count === riders.length) return `All ${riders.length} Riders Selected`;
    if (isAllShopsSelected && count === shops.length) return `All ${shops.length} Shops Selected`;
    return `${count} Recipients Selected`;
  }, [selectedUsersList.length, isAllRidersSelected, riders.length, isAllShopsSelected, shops.length]);

  const handleProceedBulk = () => {
    if (selectedUsersList.length === 0) return;
    onSelectBulkRecipients(selectedUsersList, selectedSummaryText);
  };

  const getRoleIcon = (role: Role) => {
    switch (role) {
      case 'RIDER':
        return Bike;
      case 'SHOP':
        return Store;
      case 'DISPATCHER':
        return Compass;
      default:
        return User;
    }
  };

  const getRoleBadgeStyle = (role: Role) => {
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

  return (
    <div className="flex flex-col h-full bg-[var(--bg-app)] text-[var(--text-main)]">
      {/* Top Header */}
      <div className="p-3 bg-[var(--bg-surface)] border-b border-[var(--border-main)] flex items-center justify-between gap-2 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className="p-1.5 rounded-xl hover:bg-[var(--bg-card-hover)] text-[var(--text-main)] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h3 className="text-xs font-extrabold text-[var(--text-main)]">New Direct Message</h3>
            <p className="text-[10px] text-[var(--text-muted)]">Select a recipient or bulk message users</p>
          </div>
        </div>

        {/* Dispatcher Bulk Mode Toggle */}
        {currentRole === 'DISPATCHER' && (
          <button
            onClick={() => {
              setIsBulkMode(!isBulkMode);
              setSelectedUserIds(new Set());
            }}
            className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold flex items-center gap-1.5 transition-all ${
              isBulkMode
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-[var(--bg-card)] border border-[var(--border-main)] text-[var(--text-main)] hover:bg-[var(--bg-card-hover)]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            {isBulkMode ? 'Bulk Mode ON' : 'Bulk Mode'}
          </button>
        )}
      </div>

      {/* Search Bar */}
      <div className="p-3 bg-[var(--bg-surface)] border-b border-[var(--border-main)] space-y-2">
        <AppSearchInput
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name, role, phone or shop..."
          onClear={() => setSearchQuery('')}
          variant="filled"
        />

        {/* Role Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {[
            { key: 'ALL', label: 'All Users' },
            { key: 'RIDER', label: 'Riders' },
            { key: 'SHOP', label: 'Shops' },
            { key: 'DISPATCHER', label: 'Dispatchers' },
          ].map((item) => {
            const isActive = filterRole === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setFilterRole(item.key as RecipientFilterType)}
                className={`px-3 py-1 rounded-xl text-[10px] font-extrabold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[var(--brand-primary)] text-white shadow-xs'
                    : 'bg-[var(--bg-card)] border border-[var(--border-main)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Bulk Action Quick Presets for Dispatchers */}
        {isBulkMode && currentRole === 'DISPATCHER' && (
          <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-300 flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                Quick Selection Presets
              </span>
              <span className="text-[10px] font-mono font-bold text-indigo-500">
                {selectedSummaryText}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => toggleSelectAllRole('RIDER')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all flex items-center gap-1 ${
                  isAllRidersSelected
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-[var(--bg-surface)] border-[var(--border-main)] text-[var(--text-main)]'
                }`}
              >
                <Bike className="w-3 h-3" />
                {isAllRidersSelected ? 'Unselect All Riders' : '☑ All Riders'}
              </button>

              <button
                onClick={() => toggleSelectAllRole('SHOP')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all flex items-center gap-1 ${
                  isAllShopsSelected
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-[var(--bg-surface)] border-[var(--border-main)] text-[var(--text-main)]'
                }`}
              >
                <Store className="w-3 h-3" />
                {isAllShopsSelected ? 'Unselect All Shops' : '☑ All Shops'}
              </button>

              <button
                onClick={toggleSelectAllFiltered}
                className="px-2.5 py-1 rounded-lg text-[10px] font-bold border border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--text-main)]"
              >
                {isAllFilteredSelected ? 'Clear Filtered' : 'Select All Filtered'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* Recent Conversations Section */}
        {!isBulkMode && !searchQuery && filterRole === 'ALL' && recentConversations.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-[var(--text-muted)]">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
                Recent Conversations
              </span>
              <span>{recentConversations.length} Active</span>
            </div>

            <div className="space-y-1.5">
              {recentConversations.map((conv) => {
                const otherMember =
                  conv.members.find((m) => m.userId !== currentUserId) || conv.members[0];
                const presence = getUserPresence(otherMember?.userId || '');
                const formattedTime = new Date(conv.lastMessageAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <button
                    key={conv.id}
                    onClick={() => {
                      const matchedUser = availableUsers.find((u) => u.id === otherMember.userId);
                      if (matchedUser) {
                        onSelectRecipient(matchedUser);
                      } else {
                        // Fallback user profile
                        onSelectRecipient({
                          id: otherMember.userId,
                          homageId: `HOM-${otherMember.userId.slice(-6)}`,
                          fullName: otherMember.fullName,
                          role: otherMember.role,
                          email: `${otherMember.userId}@homage.co.ke`,
                          phone: '+254 700 000 000',
                          accountStatus: 'ACTIVE',
                          isEmailVerified: true,
                          createdAt: new Date().toISOString(),
                        });
                      }
                    }}
                    className="w-full p-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-main)] hover:bg-[var(--bg-card-hover)] text-left flex items-center justify-between gap-2 transition-all"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold text-xs shrink-0">
                        {otherMember.fullName.charAt(0)}
                      </div>
                      <div className="min-w-0 pr-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-[var(--text-main)] truncate">
                            {conv.title}
                          </span>
                          <span
                            className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded border ${getRoleBadgeStyle(
                              otherMember.role
                            )}`}
                          >
                            {otherMember.role}
                          </span>
                        </div>
                        <p className="text-[10px] text-[var(--text-muted)] truncate mt-0.5">
                          {conv.lastMessageText || 'No recent messages'}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[10px] text-[var(--text-muted)] font-mono">{formattedTime}</span>
                      <div className="flex justify-end mt-1">
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-500/10 text-[var(--text-muted)] font-mono">
                          {presence.status.toLowerCase()}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* User Directory List */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-[var(--text-muted)]">
            <span className="flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
              Directory ({filteredUsers.length} Users)
            </span>
          </div>

          {filteredUsers.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--text-muted)] font-mono">
              No recipients found matching search or filter.
            </div>
          ) : (
            <div className="space-y-1.5">
              {filteredUsers.map((user) => {
                const isSelected = selectedUserIds.has(user.id);
                const IconComp = getRoleIcon(user.role);
                const presence = getUserPresence(user.id);

                return (
                  <div
                    key={user.id}
                    onClick={() => {
                      if (isBulkMode) {
                        toggleSelectUser(user.id);
                      } else {
                        onSelectRecipient(user);
                      }
                    }}
                    className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between gap-3 cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-indigo-500/10 border-indigo-500 shadow-xs'
                        : 'bg-[var(--bg-card)] border-[var(--border-main)] hover:bg-[var(--bg-card-hover)]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {isBulkMode && (
                        <div className="text-indigo-600 dark:text-indigo-400 shrink-0">
                          {isSelected ? (
                            <CheckSquare className="w-5 h-5 fill-indigo-600/20" />
                          ) : (
                            <Square className="w-5 h-5 text-[var(--text-muted)]" />
                          )}
                        </div>
                      )}

                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold text-xs shrink-0">
                        <IconComp className="w-5 h-5" />
                      </div>

                      <div className="min-w-0 pr-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-[var(--text-main)] truncate">
                            {user.fullName}
                          </span>
                          <span
                            className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded border ${getRoleBadgeStyle(
                              user.role
                            )}`}
                          >
                            {user.role}
                          </span>
                        </div>

                        <p className="text-[10px] text-[var(--text-muted)] truncate mt-0.5">
                          {user.businessName || user.phone || user.email}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        {presence.status === 'ONLINE' ? 'Online' : 'Offline'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bulk Send Action Bar */}
      {isBulkMode && (
        <div className="p-3 bg-[var(--bg-surface)] border-t border-[var(--border-main)] flex items-center justify-between gap-3">
          <div className="text-xs">
            <p className="font-extrabold text-[var(--text-main)]">{selectedSummaryText}</p>
            <p className="text-[10px] text-[var(--text-muted)]">Dispatch broadcast message</p>
          </div>

          <button
            onClick={handleProceedBulk}
            disabled={selectedUsersList.length === 0}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-indigo-500 active:scale-95 flex items-center gap-1.5 transition-all shadow-xs"
          >
            <Send className="w-3.5 h-3.5" />
            Compose Bulk ({selectedUsersList.length})
          </button>
        </div>
      )}
    </div>
  );
};
