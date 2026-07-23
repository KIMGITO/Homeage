import React, { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { BottomSheet } from './BottomSheet';
import { Compass, Store, Bike, Check, User, LogIn, UserPlus } from 'lucide-react';
import { nativeService } from '../../services/nativeService';
import { UserProfileSheet } from '../../features/auth/components/UserProfileSheet';

interface RoleSwitchSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RoleSwitchSheet: React.FC<RoleSwitchSheetProps> = ({ isOpen, onClose }) => {
  const {
    currentRole,
    currentUser,
    users,
    setCurrentUserById,
    openAuthModal,
  } = useAuthStore();

  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const handleUserSelect = (userId: string) => {
    nativeService.hapticSelection();
    setCurrentUserById(userId);
    onClose();
  };

  return (
    <>
      <BottomSheet
        isOpen={isOpen}
        onClose={onClose}
        title="Switch Account & Role"
        subtitle={currentUser ? `Logged in as ${currentUser.fullName} (${currentUser.role})` : 'Homage Unified Portal'}
      >
        <div className="space-y-3.5 text-xs">
          {/* Active Profile Card & Quick Edit */}
          {currentUser ? (
            <div className="p-3 bg-neon-blue-purple rounded-2xl text-white flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center font-black text-white text-base">
                  {currentUser.fullName.charAt(0)}
                </div>
                <div>
                  <div className="font-extrabold text-sm text-white leading-tight">{currentUser.fullName}</div>
                  <div className="text-[10px] text-white/80 font-medium">{currentUser.email} • {currentUser.role}</div>
                </div>
              </div>

              <button
                onClick={() => {
                  nativeService.hapticImpact('light');
                  onClose();
                  setIsProfileOpen(true);
                }}
                className="px-3 py-1.5 rounded-xl bg-white text-slate-900 font-extrabold text-[11px] shadow-xs hover:bg-slate-100"
              >
                Profile
              </button>
            </div>
          ) : (
            <div className="p-3 bg-[var(--status-info-bg)] border border-[var(--status-info-border)] rounded-2xl flex items-center justify-between">
              <div>
                <p className="font-extrabold text-[var(--status-info-text)]">Not Logged In</p>
                <p className="text-[10px] text-[var(--text-muted)]">Sign in or create a Shop or Rider account</p>
              </div>
              <button
                onClick={() => {
                  onClose();
                  openAuthModal('LOGIN');
                }}
                className="px-3 py-1.5 rounded-xl bg-[var(--brand-primary)] text-white font-black text-xs"
              >
                Log In
              </button>
            </div>
          )}

          {/* Quick User Account Switching List */}
          <div className="space-y-1.5">
            <label className="font-extrabold text-[var(--text-muted)] uppercase tracking-wider text-[10px]">
              Switch Active User Account:
            </label>
            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {users.map((u) => {
                const isCurrent = currentUser?.id === u.id;
                return (
                  <button
                    key={u.id}
                    onClick={() => handleUserSelect(u.id)}
                    className={`w-full p-2.5 rounded-2xl border text-left flex items-center justify-between transition-all ${
                      isCurrent
                        ? 'border-[var(--brand-primary)] bg-[var(--status-info-bg)] text-[var(--status-info-text)] ring-2 ring-[var(--brand-primary)]/20'
                        : 'border-[var(--border-main)] bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] text-[var(--text-main)]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-main)] flex items-center justify-center font-bold text-xs shrink-0">
                        {u.role === 'SHOP' ? (
                          <Store className="w-3.5 h-3.5 text-amber-500" />
                        ) : u.role === 'RIDER' ? (
                          <Bike className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Compass className="w-3.5 h-3.5 text-indigo-500" />
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-xs leading-tight">
                          {u.fullName} {u.businessName && `(${u.businessName})`}
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)]">
                          {u.email} • Status: {u.accountStatus}
                        </div>
                      </div>
                    </div>

                    {isCurrent && <Check className="w-4 h-4 text-[var(--brand-primary)] stroke-[3]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--border-main)] flex gap-2">
            <button
              onClick={() => {
                onClose();
                openAuthModal('LOGIN');
              }}
              className="flex-1 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] text-[var(--text-main)] font-bold text-center flex items-center justify-center gap-1.5"
            >
              <LogIn className="w-3.5 h-3.5" />
              Login / Switch
            </button>
            <button
              onClick={() => {
                onClose();
                openAuthModal('REGISTER_ROLE');
              }}
              className="flex-1 py-2 rounded-xl bg-neon-blue-purple text-white font-black text-center flex items-center justify-center gap-1.5 shadow-xs"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Register Account
            </button>
          </div>
        </div>
      </BottomSheet>

      <UserProfileSheet isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
    </>
  );
};
