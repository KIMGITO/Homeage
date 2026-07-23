import React, { useState } from 'react';
import { BottomSheet } from '../../../components/mobile/BottomSheet';
import { useAuthStore } from '../../../stores/authStore';
import { User, KeyRound, LogOut, Check } from 'lucide-react';
import { nativeService } from '../../../services/nativeService';
import { AppInput, AppPhoneInput } from '../../../components/inputs';

interface UserProfileSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UserProfileSheet: React.FC<UserProfileSheetProps> = ({ isOpen, onClose }) => {
  const { currentUser, updateProfile, logout, openAuthModal } = useAuthStore();

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [businessName, setBusinessName] = useState(currentUser?.businessName || '');
  const [businessLocation, setBusinessLocation] = useState(currentUser?.businessLocation || '');
  const [vehicle, setVehicle] = useState(currentUser?.vehicle || '');
  const [plateNumber, setPlateNumber] = useState(currentUser?.plateNumber || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!currentUser) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(currentUser.id, {
      fullName,
      phone,
      businessName: currentUser.role === 'SHOP' ? businessName : undefined,
      businessLocation: currentUser.role === 'SHOP' ? businessLocation : undefined,
      vehicle: currentUser.role === 'RIDER' ? vehicle : undefined,
      plateNumber: currentUser.role === 'RIDER' ? plateNumber : undefined,
    });

    setSavedSuccess(true);
    nativeService.hapticNotification('success');
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="User Account Profile"
      subtitle={`${currentUser.role} • ${currentUser.email}`}
    >
      <form onSubmit={handleSave} className="space-y-3 text-xs">
        {savedSuccess && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-extrabold rounded-2xl flex items-center gap-2">
            <Check className="w-4 h-4 stroke-[3]" />
            Profile updated successfully!
          </div>
        )}

        <div className="flex items-center gap-3 p-3 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-main)]">
          <div className="w-12 h-12 rounded-2xl bg-[var(--brand-primary)] text-white font-black flex items-center justify-center text-lg shadow-sm">
            {currentUser.fullName.charAt(0)}
          </div>
          <div>
            <div className="font-extrabold text-sm text-[var(--text-main)]">{currentUser.fullName}</div>
            <div className="text-[10px] text-[var(--text-muted)] font-medium flex items-center gap-1.5 mt-0.5">
              <span className="px-1.5 py-0.5 rounded bg-[var(--border-main)] font-mono uppercase text-[9px] font-extrabold">
                {currentUser.role}
              </span>
              <span>{currentUser.accountStatus}</span>
            </div>
          </div>
        </div>

        {/* Core Fields */}
        <AppInput
          label="Full Name"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          prefixIcon={<User className="w-4 h-4 text-[var(--text-muted)]" />}
          variant="outlined"
        />

        <AppPhoneInput
          label="Phone Number"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          variant="outlined"
        />

        {/* Role Specifics */}
        {currentUser.role === 'SHOP' && (
          <>
            <AppInput
              label="Business Name"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              variant="outlined"
            />
            <AppInput
              label="Business Location"
              value={businessLocation}
              onChange={(e) => setBusinessLocation(e.target.value)}
              variant="outlined"
            />
          </>
        )}

        {currentUser.role === 'RIDER' && (
          <div className="grid grid-cols-2 gap-2">
            <AppInput
              label="Vehicle"
              value={vehicle}
              onChange={(e) => setVehicle(e.target.value)}
              variant="outlined"
            />
            <AppInput
              label="Plate Number"
              value={plateNumber}
              onChange={(e) => setPlateNumber(e.target.value)}
              variant="outlined"
            />
          </div>
        )}

        {currentUser.role === 'DISPATCHER' && (
          <div className="p-3 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-main)] space-y-1">
            <div className="text-[10px] uppercase font-extrabold text-[var(--text-muted)]">Staff Details</div>
            <div className="font-bold text-[var(--text-main)]">
              Staff #: {currentUser.staffNumber || 'DSP-101'} • {currentUser.position || 'Dispatcher'}
            </div>
          </div>
        )}

        <button
          type="submit"
          className="w-full py-3 rounded-2xl bg-neon-blue-purple text-white font-black text-xs shadow-md active:scale-98 transition-transform"
        >
          Save Changes
        </button>

        <div className="pt-2 border-t border-[var(--border-main)] flex justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              openAuthModal('FORGOT_PASSWORD');
            }}
            className="flex-1 py-2 rounded-xl border border-[var(--border-main)] text-[var(--text-main)] font-bold text-center flex items-center justify-center gap-1"
          >
            <KeyRound className="w-3.5 h-3.5" />
            Reset Password
          </button>
          <button
            type="button"
            onClick={() => {
              logout();
              onClose();
            }}
            className="flex-1 py-2 rounded-xl border border-red-500/20 text-red-500 bg-red-50 dark:bg-red-950/20 font-bold text-center flex items-center justify-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </form>
    </BottomSheet>
  );
};
