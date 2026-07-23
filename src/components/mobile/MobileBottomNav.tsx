import React from 'react';
import { motion } from 'motion/react';
import { useAuthStore } from '../../stores/authStore';
import {
  Package,
  History,
  PlusCircle,
  Truck,
  Users,
  Wallet,
  Receipt,
  CheckCircle2,
  Compass,
  Bike,
  Banknote,
} from 'lucide-react';
import { nativeService } from '../../services/nativeService';

interface MobileBottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  badgeCounts?: Record<string, number>;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onTabChange,
  badgeCounts = {},
}) => {
  const { currentRole } = useAuthStore();

  let tabs: { id: string; label: string; icon: any; isAction?: boolean }[] = [];

  if (currentRole === 'SHOP') {
    tabs = [
      { id: 'active', label: 'Deliveries', icon: Package },
      { id: 'new_request', label: 'Request', icon: PlusCircle, isAction: true },
      { id: 'history', label: 'History', icon: History },
    ];
  } else if (currentRole === 'DISPATCHER') {
    tabs = [
      { id: 'pipeline', label: 'Dispatch', icon: Compass },
      { id: 'riders', label: 'Riders', icon: Bike },
      { id: 'earnings', label: 'Earnings', icon: Banknote },
      { id: 'reconcile', label: 'COD Cash', icon: Receipt },
      { id: 'closing', label: 'Closing', icon: CheckCircle2 },
    ];
  } else if (currentRole === 'RIDER') {
    tabs = [
      { id: 'tasks', label: 'My Tasks', icon: Truck },
      { id: 'pouch', label: 'Pouch', icon: Receipt },
      { id: 'wallet', label: 'Wallet', icon: Wallet },
      { id: 'history', label: 'History', icon: History },
    ];
  }

  const handleTabClick = (tabId: string) => {
    nativeService.hapticSelection();
    onTabChange(tabId);
  };

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 bg-[var(--bg-surface)]/95 backdrop-blur-lg shadow-lg px-2 pb-2.5 pt-2 transition-colors duration-200 border-t border-slate-100 dark:border-slate-800/60">
      <div className="max-w-lg mx-auto flex items-center justify-around relative">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const count = badgeCounts[tab.id] || 0;

          if (tab.isAction) {
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className="flex flex-col items-center justify-center relative -top-3.5 cursor-pointer"
              >
                <div className="w-12 h-12 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center shadow-lg active:scale-95 transition-transform border-4 border-[var(--bg-surface)]">
                  <Icon className="w-6 h-6 stroke-[2.2]" />
                </div>
                <span className="text-[10px] font-semibold text-[var(--text-main)] mt-0.5">
                  {tab.label}
                </span>
              </button>
            );
          }

          return (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`flex-1 py-1 flex flex-col items-center justify-center relative transition-colors cursor-pointer min-h-[44px] ${
                isActive
                  ? 'text-indigo-600 dark:text-indigo-400 font-semibold'
                  : 'text-[var(--text-muted)] font-normal hover:text-[var(--text-main)]'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.2] scale-105' : 'stroke-[1.8]'}`} />
                {count > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center shadow-xs">
                    {count}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-1 tracking-tight leading-none">{tab.label}</span>
              {isActive && (
                <motion.div
                  layoutId="activeBottomTabPill"
                  className="w-4 h-1 rounded-full bg-indigo-600 dark:bg-indigo-400 mt-1"
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

