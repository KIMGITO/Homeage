import React, { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { useCommunication } from '../../features/communication/hooks/useCommunication';
import { Role } from '../../features/deliveries/types/delivery';
import { RoleSwitchSheet } from './RoleSwitchSheet';
import { CommunicationHubSheet } from '../../features/communication/components/CommunicationHubSheet';
import { LocationManagementModal } from '../../features/location/components/LocationManagementModal';
import { LocationDirectorySheet } from '../../features/location/components/LocationDirectorySheet';
import { UserProfileSheet } from '../../features/auth/components/UserProfileSheet';
import { MoreMenuSheet } from './MoreMenuSheet';
import { HelpCenterSheet } from '../../features/help/components/HelpCenterSheet';
import { NotificationSettingsSheet } from '../../features/communication/components/NotificationSettingsSheet';
import { INITIAL_SHOPS, INITIAL_RIDERS } from '../../services/mockData';
import { Store, Compass, Bike, ChevronDown, MoreVertical } from 'lucide-react';
import { nativeService } from '../../services/nativeService';
import { useCallHistoryStore } from '../../features/calling/stores/callHistoryStore';
import { useConversationStore } from '../../features/communication/stores/conversationStore';

export const MobileHeader: React.FC = () => {
  const { currentRole, selectedShopId, selectedRiderId } = useAuthStore();
  const { unreadNotificationsCount } = useCommunication();
  const { conversations } = useConversationStore();
  const { logs } = useCallHistoryStore();

  const [isRoleSheetOpen, setIsRoleSheetOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [isCommHubOpen, setIsCommHubOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isLocationDirectoryOpen, setIsLocationDirectoryOpen] = useState(false);
  const [isProfileSheetOpen, setIsProfileSheetOpen] = useState(false);
  const [isHelpSheetOpen, setIsHelpSheetOpen] = useState(false);
  const [isNotifSettingsOpen, setIsNotifSettingsOpen] = useState(false);
  const [commInitialTab, setCommInitialTab] = useState<'MESSAGES' | 'NOTIFICATIONS' | 'SETTINGS'>('NOTIFICATIONS');

  // Aggregate badge counts
  const unreadMessagesCount = conversations.reduce((acc, c) => acc + (c.unreadCount || 0), 0);
  const missedCallsCount = logs.filter((l) => l.status === 'MISSED').length;
  const totalPendingBadge = unreadNotificationsCount + unreadMessagesCount + missedCallsCount;

  const activeShop = INITIAL_SHOPS.find((s) => s.id === selectedShopId) || INITIAL_SHOPS[0];
  const activeRider = INITIAL_RIDERS.find((r) => r.id === selectedRiderId) || INITIAL_RIDERS[0];

  const roleMeta: Record<Role, { title: string; subtitle: string; icon: any; color: string; bg: string }> = {
    SHOP: {
      title: activeShop.name,
      subtitle: 'Shop Courier Portal',
      icon: Store,
      color: 'text-amber-500 dark:text-amber-400',
      bg: 'bg-amber-100 dark:bg-amber-950/60',
    },
    DISPATCHER: {
      title: 'Central Control Hub',
      subtitle: 'Logistics Dispatcher',
      icon: Compass,
      color: 'text-indigo-600 dark:text-indigo-400',
      bg: 'bg-indigo-100 dark:bg-indigo-950/60',
    },
    RIDER: {
      title: activeRider.name,
      subtitle: `${activeRider.vehicle} (${activeRider.plateNumber})`,
      icon: Bike,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-100 dark:bg-emerald-950/60',
    },
  };

  const currentMeta = roleMeta[currentRole];
  const ActiveIcon = currentMeta.icon;

  const openHubTab = (tab: 'MESSAGES' | 'NOTIFICATIONS' | 'SETTINGS') => {
    setCommInitialTab(tab);
    setIsCommHubOpen(true);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[var(--bg-surface)] text-[var(--text-main)] px-3.5 py-2.5 shadow-xs backdrop-blur-md transition-colors duration-200">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-2">
          {/* Brand & Role Switcher Button */}
          <button
            onClick={() => {
              nativeService.hapticImpact('light');
              setIsRoleSheetOpen(true);
            }}
            className="flex items-center gap-2.5 p-1.5 rounded-2xl bg-[var(--bg-card)] active:scale-[0.98] transition-all text-left hover:bg-[var(--bg-surface)] cursor-pointer"
          >
            <div
              className={`w-9 h-9 rounded-xl ${currentMeta.bg} ${currentMeta.color} flex items-center justify-center shrink-0`}
            >
              <ActiveIcon className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div className="pr-1">
              <div className="flex items-center gap-1">
                <span className="text-xs font-bold tracking-tight text-[var(--text-main)] line-clamp-1">
                  {currentMeta.title}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
              </div>
              <p className="text-[10px] font-medium text-[var(--text-muted)] leading-none mt-0.5">
                {currentRole} • {currentMeta.subtitle}
              </p>
            </div>
          </button>

          {/* Clean Top Bar Right: Single More Button with Aggregated Badge */}
          <button
            onClick={() => {
              nativeService.hapticImpact('light');
              setIsMoreMenuOpen(true);
            }}
            title="More Options"
            aria-label="More Options"
            className="relative w-10 h-10 rounded-full bg-[var(--bg-card)] hover:bg-[var(--bg-surface)] active:scale-95 flex items-center justify-center text-[var(--text-main)] transition-all cursor-pointer"
          >
            <MoreVertical className="w-5 h-5 text-[var(--text-main)]" />

            {/* Notification Badge on More Button */}
            {totalPendingBadge > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shadow-xs animate-in zoom-in-50">
                {totalPendingBadge > 9 ? '9+' : totalPendingBadge}
              </span>
            )}
          </button>
        </div>
      </header>

      <RoleSwitchSheet isOpen={isRoleSheetOpen} onClose={() => setIsRoleSheetOpen(false)} />

      <MoreMenuSheet
        isOpen={isMoreMenuOpen}
        onClose={() => setIsMoreMenuOpen(false)}
        onOpenLocations={() => {
          if (currentRole === 'DISPATCHER') {
            setIsLocationModalOpen(true);
          } else {
            setIsLocationDirectoryOpen(true);
          }
        }}
        onOpenMessages={() => openHubTab('MESSAGES')}
        onOpenNotifications={() => openHubTab('NOTIFICATIONS')}
        onOpenSettings={() => setIsNotifSettingsOpen(true)}
        onOpenProfile={() => setIsProfileSheetOpen(true)}
        onOpenHelp={() => setIsHelpSheetOpen(true)}
      />

      <CommunicationHubSheet
        isOpen={isCommHubOpen}
        onClose={() => setIsCommHubOpen(false)}
        initialTab={commInitialTab}
      />

      <HelpCenterSheet
        isOpen={isHelpSheetOpen}
        onClose={() => setIsHelpSheetOpen(false)}
        onOpenMessages={() => openHubTab('MESSAGES')}
      />

      <NotificationSettingsSheet
        isOpen={isNotifSettingsOpen}
        onClose={() => setIsNotifSettingsOpen(false)}
      />

      <LocationManagementModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
      />

      <LocationDirectorySheet
        isOpen={isLocationDirectoryOpen}
        onClose={() => setIsLocationDirectoryOpen(false)}
      />

      <UserProfileSheet
        isOpen={isProfileSheetOpen}
        onClose={() => setIsProfileSheetOpen(false)}
      />
    </>
  );
};

