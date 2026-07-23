import React from 'react';
import { Clock, ShieldAlert, Phone, LogOut, CheckCircle2 } from 'lucide-react';
import { UserProfile } from '../types/auth';
import { useAuthStore } from '../../../stores/authStore';

interface PendingApprovalViewProps {
  rider: UserProfile;
}

export const PendingApprovalView: React.FC<PendingApprovalViewProps> = ({ rider }) => {
  const { logout, openAuthModal } = useAuthStore();

  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center p-4 text-center space-y-5">
      <div className="relative">
        <div className="w-20 h-20 rounded-3xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto border border-amber-500/20 shadow-inner">
          <Clock className="w-10 h-10 animate-pulse stroke-[2.5]" />
        </div>
        <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-amber-500 text-white flex items-center justify-center text-xs font-bold border-2 border-[var(--bg-app)]">
          !
        </div>
      </div>

      <div className="space-y-2 max-w-sm mx-auto">
        <h2 className="text-xl font-black text-[var(--text-main)] tracking-tight">
          Your account is awaiting verification by Homage Logistics.
        </h2>
        <p className="text-xs text-[var(--text-muted)] font-medium leading-relaxed">
          Hello <strong>{rider.fullName}</strong>. Your rider registration request has been received. Our dispatch team is reviewing your vehicle details and national ID credentials.
        </p>
      </div>

      <div className="w-full max-w-xs bg-[var(--bg-card)] border border-[var(--border-main)] rounded-2xl p-3.5 text-left text-xs space-y-2 shadow-xs">
        <div className="flex justify-between border-b border-[var(--border-main)] pb-1.5 font-bold">
          <span className="text-[var(--text-muted)]">Rider Name:</span>
          <span className="text-[var(--text-main)]">{rider.fullName}</span>
        </div>
        <div className="flex justify-between border-b border-[var(--border-main)] pb-1.5 font-bold">
          <span className="text-[var(--text-muted)]">Vehicle & Plate:</span>
          <span className="text-[var(--text-main)]">{rider.vehicle || 'Bike'} ({rider.plateNumber || 'Pending'})</span>
        </div>
        <div className="flex justify-between border-b border-[var(--border-main)] pb-1.5 font-bold">
          <span className="text-[var(--text-muted)]">Status:</span>
          <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] uppercase font-extrabold">
            Pending Dispatcher Verification
          </span>
        </div>
      </div>

      <div className="p-3 bg-[var(--bg-surface)] border border-[var(--border-main)] rounded-2xl max-w-xs text-[11px] text-[var(--text-muted)] space-y-1">
        <p className="font-bold text-[var(--text-main)] flex items-center justify-center gap-1">
          <Phone className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
          Need Urgent Activation?
        </p>
        <p>Contact Central Dispatch desk at <strong>+254 700 000 000</strong></p>
      </div>

      <div className="flex gap-2">
        <button
          onClick={logout}
          className="px-4 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-main)] text-xs font-extrabold text-[var(--text-main)] hover:bg-[var(--bg-card-hover)] flex items-center gap-1.5"
        >
          <LogOut className="w-3.5 h-3.5" />
          Log Out
        </button>
        <button
          onClick={() => openAuthModal('LOGIN')}
          className="px-4 py-2 rounded-xl bg-neon-blue-purple text-white text-xs font-black shadow-xs"
        >
          Switch Account
        </button>
      </div>
    </div>
  );
};
