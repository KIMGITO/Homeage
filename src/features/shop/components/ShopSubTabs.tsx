import React from 'react';
import { Clock, History } from 'lucide-react';
import { nativeService } from '../../../services/nativeService';

interface ShopSubTabsProps {
  activeSubTab: 'active' | 'history';
  onSubTabChange: (tab: 'active' | 'history') => void;
  activeCount: number;
  historyCount: number;
}

export const ShopSubTabs: React.FC<ShopSubTabsProps> = ({
  activeSubTab,
  onSubTabChange,
  activeCount,
  historyCount,
}) => {
  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border-main)] p-1 rounded-2xl flex items-center text-xs font-bold">
      <button
        onClick={() => {
          nativeService.hapticSelection();
          onSubTabChange('active');
        }}
        className={`flex-1 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
          activeSubTab === 'active'
            ? 'bg-[var(--bg-card)] text-[var(--brand-primary)] shadow-xs border border-[var(--border-main)] font-extrabold'
            : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
        }`}
      >
        <Clock className="w-3.5 h-3.5" />
        <span>Active ({activeCount})</span>
      </button>
      <button
        onClick={() => {
          nativeService.hapticSelection();
          onSubTabChange('history');
        }}
        className={`flex-1 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
          activeSubTab === 'history'
            ? 'bg-[var(--bg-card)] text-[var(--brand-primary)] shadow-xs border border-[var(--border-main)] font-extrabold'
            : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
        }`}
      >
        <History className="w-3.5 h-3.5" />
        <span>History ({historyCount})</span>
      </button>
    </div>
  );
};
