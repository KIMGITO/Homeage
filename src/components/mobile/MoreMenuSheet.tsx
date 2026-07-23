import React from 'react';
import { BottomSheet } from './BottomSheet';
import { useAuthStore } from '../../stores/authStore';
import { useThemeStore } from '../../stores/themeStore';
import { useCommunication } from '../../features/communication/hooks/useCommunication';
import { useCallHistoryStore } from '../../features/calling/stores/callHistoryStore';
import { useConversationStore } from '../../features/communication/stores/conversationStore';
import { useTrashArchiveStore } from '../../stores/trashArchiveStore';
import { nativeService } from '../../services/nativeService';
import {
  MapPin,
  MessageSquare,
  Phone,
  Sun,
  Moon,
  Settings,
  User,
  HelpCircle,
  Bell,
  ChevronRight,
  Sparkles,
  Trash2,
  Archive,
} from 'lucide-react';

interface MoreMenuSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLocations: () => void;
  onOpenMessages: () => void;
  onOpenNotifications: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
  onOpenHelp: () => void;
  onOpenLegal?: () => void;
}

export const MoreMenuSheet: React.FC<MoreMenuSheetProps> = ({
  isOpen,
  onClose,
  onOpenLocations,
  onOpenMessages,
  onOpenNotifications,
  onOpenSettings,
  onOpenProfile,
  onOpenHelp,
  onOpenLegal,
}) => {
  const { currentRole, currentUser } = useAuthStore();
  const { isDark, toggleTheme } = useThemeStore();
  const { unreadNotificationsCount } = useCommunication();
  const { conversations } = useConversationStore();
  const { logs } = useCallHistoryStore();
  const { trashItems, archivedItems, openTrashSheet, openArchiveSheet } =
    useTrashArchiveStore();

  // Aggregate unread items
  const unreadMessagesCount = conversations.reduce(
    (acc, c) => acc + (c.unreadCount || 0),
    0
  );
  const missedCallsCount = logs.filter((l) => l.status === 'MISSED').length;

  const handleAction = (actionFn: () => void) => {
    nativeService.hapticImpact('light');
    onClose();
    actionFn();
  };

  const handleHelp = () => {
    nativeService.hapticImpact('medium');
    onClose();
    window.dispatchEvent(
      new CustomEvent('app:toast', {
        detail: {
          text: '❓ Need help? Contact central dispatcher support at +254 700 000 000.',
        },
      })
    );
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="More Actions"
      subtitle={`${currentUser?.fullName || 'User'} • ${currentRole}`}
    >
      <div className="space-y-4 pb-2 text-xs">
        {/* Quick Profile Summary Banner */}
        <div
          onClick={() => handleAction(onOpenProfile)}
          className="p-3 rounded-2xl bg-[var(--bg-surface)] hover:bg-[var(--bg-surface)]/80 active:scale-[0.99] transition-all cursor-pointer flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-xs">
              {currentUser?.fullName?.charAt(0) || 'U'}
            </div>
            <div>
              <div className="font-semibold text-[var(--text-main)] text-xs">
                {currentUser?.fullName || 'User Profile'}
              </div>
              <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                {currentUser?.email || 'View and manage profile settings'}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
        </div>

        {/* Menu Section 1: Main Features */}
        <div className="space-y-1">
          <div className="px-1 text-[11px] font-semibold text-[var(--text-muted)] mb-1">
            Navigation & Services
          </div>

          <div className="bg-[var(--bg-surface)] rounded-2xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/50">
            {/* Locations */}
            <button
              type="button"
              onClick={() => handleAction(onOpenLocations)}
              className="w-full px-3.5 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-medium text-[var(--text-main)] text-xs">
                    Locations & Rates
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    {currentRole === 'DISPATCHER'
                      ? 'Manage location rates and pricing'
                      : 'View delivery zone rates & registry'}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
            </button>

            {/* Messages */}
            <button
              type="button"
              onClick={() => handleAction(onOpenMessages)}
              className="w-full px-3.5 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-medium text-[var(--text-main)] text-xs">
                    Messages & Chat
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    Direct messaging with riders & dispatchers
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {unreadMessagesCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-semibold">
                    {unreadMessagesCount}
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
              </div>
            </button>

            {/* Voice Calls */}
            <button
              type="button"
              onClick={() =>
                handleAction(() =>
                  useCallHistoryStore.getState().setHistoryOpen(true)
                )
              }
              className="w-full px-3.5 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-medium text-[var(--text-main)] text-xs">
                    Voice Calls & Logs
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    Call history and instant WebRTC calls
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {missedCallsCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-semibold">
                    {missedCallsCount} Missed
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
              </div>
            </button>

            {/* Notifications */}
            <button
              type="button"
              onClick={() => handleAction(onOpenNotifications)}
              className="w-full px-3.5 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-medium text-[var(--text-main)] text-xs">
                    Notification Center
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    System push notifications & delivery alerts
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {unreadNotificationsCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-semibold">
                    {unreadNotificationsCount}
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
              </div>
            </button>

            {/* Archive Center */}
            <button
              type="button"
              onClick={() => handleAction(() => openArchiveSheet('ALL'))}
              className="w-full px-3.5 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Archive className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-medium text-[var(--text-main)] text-xs">
                    Archive Center
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    Search & restore archived records
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {archivedItems.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-semibold">
                    {archivedItems.length}
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
              </div>
            </button>

            {/* Trash (30-Day Retention) */}
            <button
              type="button"
              onClick={() => handleAction(() => openTrashSheet('ALL'))}
              className="w-full px-3.5 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <Trash2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-medium text-[var(--text-main)] text-xs">
                    Trash (30-Day Retention)
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    Recover deleted records before 30-day purge
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {trashItems.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black">
                    {trashItems.length}
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
              </div>
            </button>
          </div>
        </div>

        {/* Menu Section 2: Preferences & Account */}
        <div className="space-y-1">
          <div className="px-1 text-[11px] font-semibold text-[var(--text-muted)] mb-1">
            Preferences & Account
          </div>

          <div className="bg-[var(--bg-surface)] rounded-2xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/50">
            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => {
                nativeService.hapticImpact('light');
                toggleTheme();
              }}
              className="w-full px-3.5 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                  {isDark ? (
                    <Sun className="w-4 h-4 text-amber-400" />
                  ) : (
                    <Moon className="w-4 h-4 text-indigo-600" />
                  )}
                </div>
                <div>
                  <div className="font-medium text-[var(--text-main)] text-xs">
                    Appearance
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    Currently in {isDark ? 'Dark Mode' : 'Light Mode'}
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                {isDark ? 'Switch Light' : 'Switch Dark'}
              </span>
            </button>

            {/* Profile */}
            <button
              type="button"
              onClick={() => handleAction(onOpenProfile)}
              className="w-full px-3.5 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-medium text-[var(--text-main)] text-xs">
                    Profile & Account
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    Manage details, vehicles & security
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
            </button>

            {/* Settings */}
            <button
              type="button"
              onClick={() => handleAction(onOpenSettings)}
              className="w-full px-3.5 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-500/15 text-slate-600 dark:text-slate-400 flex items-center justify-center">
                  <Settings className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-medium text-[var(--text-main)] text-xs">
                    Settings
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    App preferences and notification channels
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
            </button>

            {/* Help */}
            <button
              type="button"
              onClick={() => handleAction(onOpenHelp)}
              className="w-full px-3.5 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-medium text-[var(--text-main)] text-xs">
                    Help Center & Support
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    Search FAQs, guides, bug report & hotline
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
            </button>
          </div>
        </div>
      </div>
    </BottomSheet>
  );
};
