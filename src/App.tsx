import React, { useState, useEffect } from 'react';
import { useAuthStore } from './stores/authStore';
import { useWalletStore } from './stores/walletStore';
import { useDeliveries } from './hooks/useDeliveries';
import { useRiders } from './hooks/useRiders';
import { useLocationStore } from './features/location/stores/locationStore';
import { useThemeStore } from './stores/themeStore';
import { usePresence } from './features/communication/hooks/usePresence';
import { MobileHeader } from './components/mobile/MobileHeader';
import { MobileBottomNav } from './components/mobile/MobileBottomNav';
import { ToastContainer } from './features/communication/components/ToastContainer';
import { VoiceCallOverlay } from './features/calling/components/VoiceCallOverlay';
import { ShopView } from './features/shop/components/ShopView';
import { DispatcherDashboardView } from './features/dispatcher/components/DispatcherDashboardView';
import { RiderView } from './features/rider/components/RiderView';
import { AuthModal } from './features/auth/components/AuthModal';
import { TermsAcceptanceModal } from './features/legal/components/TermsAcceptanceModal';
import { UndoSnackbarContainer } from './components/common/UndoSnackbarContainer';
import { TrashManagementSheet } from './components/common/TrashManagementSheet';
import { ArchiveManagementSheet } from './components/common/ArchiveManagementSheet';
import { useTrashArchiveStore } from './stores/trashArchiveStore';
import { NetworkSyncIndicator } from './components/common/NetworkSyncIndicator';
import { PullToRefresh } from './components/common/PullToRefresh';
import { MailCheck } from 'lucide-react';

export default function App() {
  const { currentRole, initializeOfflineCache: initAuthOffline } = useAuthStore();
  const { initializeOfflineCache: initWalletOffline } = useWalletStore();
  const { pipelines, activeRiderDeliveries } = useDeliveries();
  const { riders } = useRiders();
  const { initTheme } = useThemeStore();
  const {
    isTrashSheetOpen,
    closeTrashSheet,
    isArchiveSheetOpen,
    closeArchiveSheet,
    run30DayCleanup,
  } = useTrashArchiveStore();

  usePresence();

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    initTheme();
    initAuthOffline();
    initWalletOffline();

    run30DayCleanup();

    const handleToast = (e: any) => {
      if (e.detail?.text) {
        setToastMessage(e.detail.text);
        setTimeout(() => {
          setToastMessage(null);
        }, 5000);
      }
    };

    window.addEventListener('app:toast', handleToast);
    return () => window.removeEventListener('app:toast', handleToast);
  }, [initTheme, initAuthOffline, initWalletOffline, run30DayCleanup]);

  // Role Tab state
  const [shopTab, setShopTab] = useState('active');
  const [dispatcherTab, setDispatcherTab] = useState('pipeline');
  const [riderTab, setRiderTab] = useState('tasks');

  const { negotiations } = useLocationStore();
  const pendingLocationRequests = negotiations.filter((n) => n.status === 'AWAITING_APPROVAL').length;

  const uncollectedPouchesCount = riders.filter((r) => r.cashPouch > 0).length;

  const getActiveTab = () => {
    if (currentRole === 'SHOP') return shopTab;
    if (currentRole === 'DISPATCHER') return dispatcherTab;
    if (currentRole === 'RIDER') return riderTab;
    return '';
  };

  const handleTabChange = (tab: string) => {
    if (currentRole === 'SHOP') setShopTab(tab);
    if (currentRole === 'DISPATCHER') setDispatcherTab(tab);
    if (currentRole === 'RIDER') setRiderTab(tab);
  };

  const handleGlobalRefresh = async () => {
    await Promise.all([
      initAuthOffline(),
      initWalletOffline(),
    ]);
  };

  const badgeCounts: Record<string, number> = {
    pipeline: pipelines.newRequests.length,
    locations: pendingLocationRequests,
    reconcile: uncollectedPouchesCount,
    tasks: activeRiderDeliveries.length,
  };

  return (
    <div className="min-h-screen bg-[var(--bg-app)] text-[var(--text-main)] flex flex-col font-sans transition-colors duration-200 relative">
      {/* Network Connectivity & Sync Status Indicator Pill */}
      <NetworkSyncIndicator />

      {/* Real-Time Mobile Toast Container */}
      <ToastContainer />

      {/* Toast Banner for OTP / Email notifications */}
      {toastMessage && (
        <div className="fixed top-3 inset-x-3 z-50 max-w-sm mx-auto p-3.5 bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-extrabold text-xs rounded-2xl shadow-xl flex items-center gap-2.5 animate-bounce border border-white/20">
          <MailCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="flex-1">{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="text-[10px] uppercase font-black opacity-80 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* WebRTC Voice Calling Active / Ringing Overlay */}
      <VoiceCallOverlay />

      {/* Header */}
      <MobileHeader />

      {/* Main View Container with Pull-to-Refresh */}
      <main className="flex-1 pb-20 overflow-y-auto">
        <PullToRefresh onRefresh={handleGlobalRefresh}>
          {currentRole === 'SHOP' && <ShopView activeTab={shopTab} />}
          {currentRole === 'DISPATCHER' && <DispatcherDashboardView activeTab={dispatcherTab} />}
          {currentRole === 'RIDER' && <RiderView activeTab={riderTab} />}
        </PullToRefresh>
      </main>

      {/* Navigation */}
      <MobileBottomNav
        activeTab={getActiveTab()}
        onTabChange={handleTabChange}
        badgeCounts={badgeCounts}
      />

      {/* Global Auth Modal */}
      <AuthModal />

      {/* Terms & Privacy Acceptance Modal */}
      <TermsAcceptanceModal />

      {/* Undo Snackbar & Trash/Archive Sheets */}
      <UndoSnackbarContainer />
      <TrashManagementSheet isOpen={isTrashSheetOpen} onClose={closeTrashSheet} />
      <ArchiveManagementSheet isOpen={isArchiveSheetOpen} onClose={closeArchiveSheet} />
    </div>
  );
}
