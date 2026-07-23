import React, { useState, useEffect } from 'react';
import {
  X,
  Mail,
  Lock,
  ArrowRight,
  User,
  Phone,
  Store,
  MapPin,
  Bike,
  ShieldCheck,
  KeyRound,
  RotateCw,
} from 'lucide-react';
import { useAuthStore } from '../../../stores/authStore';
import { BottomSheet } from '../../../components/mobile/BottomSheet';
import { nativeService } from '../../../services/nativeService';
import {
  AppInput,
  AppPasswordInput,
  AppPhoneInput,
} from '../../../components/inputs';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    authScreen,
    selectedRegisterRole,
    otpSession,
    otpError,
    closeAuthModal,
    setAuthScreen,
    setSelectedRegisterRole,
    login,
    startRegistrationOtp,
    startForgotPasswordOtp,
    verifyOtpCode,
    resendOtpCode,
    resetPasswordWithOtp,
    users,
    setCurrentUserById,
  } = useAuthStore();

  // Form States
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPin, setLoginPin] = useState('');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');

  // Shop Fields
  const [businessName, setBusinessName] = useState('');
  const [businessLocation, setBusinessLocation] = useState('');

  // Rider Fields
  const [nationalId, setNationalId] = useState('');
  const [vehicle, setVehicle] = useState('Motorbike TVS 125');
  const [plateNumber, setPlateNumber] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');

  // OTP Fields
  const [otpCode, setOtpCode] = useState('');
  const [resendTimer, setResendTimer] = useState(0);

  // Error Messages
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [newPin, setNewPin] = useState('');

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (otpSession && otpSession.resendAvailableAt > Date.now()) {
      interval = setInterval(() => {
        const remaining = Math.max(0, Math.ceil((otpSession.resendAvailableAt - Date.now()) / 1000));
        setResendTimer(remaining);
      }, 1000);
    } else {
      setResendTimer(0);
    }
    return () => clearInterval(interval);
  }, [otpSession]);

  if (!isAuthModalOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    const result = login(loginEmail, loginPin);
    if (!result.success && result.error) {
      setErrorMessage(result.error);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const result = startRegistrationOtp({
      fullName,
      email,
      phone,
      password: pin,
      role: selectedRegisterRole || 'SHOP',
      businessName: selectedRegisterRole === 'SHOP' ? businessName : undefined,
      businessLocation: selectedRegisterRole === 'SHOP' ? businessLocation : undefined,
      nationalId: selectedRegisterRole === 'RIDER' ? nationalId : undefined,
      vehicle: selectedRegisterRole === 'RIDER' ? vehicle : undefined,
      plateNumber: selectedRegisterRole === 'RIDER' ? plateNumber : undefined,
      emergencyContact: selectedRegisterRole === 'RIDER' ? emergencyContact : undefined,
    });

    if (!result.success && result.error) {
      setErrorMessage(result.error);
    }
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    const result = startForgotPasswordOtp(email);
    if (!result.success && result.error) {
      setErrorMessage(result.error);
    }
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    const result = verifyOtpCode(otpCode);
    if (!result.success && result.error) {
      setErrorMessage(result.error);
    }
  };

  const handleResetPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPin) return;
    resetPasswordWithOtp(newPin);
  };

  return (
    <BottomSheet
      isOpen={isAuthModalOpen}
      onClose={closeAuthModal}
      title={
        authScreen === 'LOGIN'
          ? 'Account Login'
          : authScreen === 'ROLE_SELECTION'
          ? 'Select Account Type'
          : authScreen === 'REGISTER'
          ? `Register ${selectedRegisterRole === 'SHOP' ? 'Shop' : 'Rider'}`
          : authScreen === 'OTP_VERIFICATION'
          ? 'Verify Security OTP'
          : authScreen === 'FORGOT_PASSWORD'
          ? 'Reset Security PIN'
          : 'New 4-Digit PIN'
      }
    >
      <div className="space-y-4 pb-4">
        {(errorMessage || otpError) && (
          <div className="p-3 rounded-xl bg-[var(--status-danger-bg)] border border-[var(--status-danger)]/30 text-[var(--status-danger)] text-xs font-bold flex items-start space-x-2">
            <X className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{errorMessage || otpError}</span>
          </div>
        )}

        {/* SCREEN 1: LOGIN */}
        {authScreen === 'LOGIN' && (
          <form onSubmit={handleLoginSubmit} className="space-y-3.5">
            <AppInput
              label="Email Address"
              type="email"
              required
              placeholder="user@homage.co.ke"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              variant="outlined"
            />

            <div className="space-y-1">
              <div className="flex justify-end items-center mb-1">
                <button
                  type="button"
                  onClick={() => {
                    nativeService.hapticSelection();
                    setAuthScreen('FORGOT_PASSWORD');
                  }}
                  className="text-[10px] font-bold text-[var(--brand-primary)] hover:underline"
                >
                  Forgot PIN?
                </button>
              </div>
              <AppPasswordInput
                label="4-Digit PIN"
                required
                maxLength={4}
                placeholder="••••"
                value={loginPin}
                onChange={(e) => setLoginPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                variant="outlined"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-neon-blue-purple text-white font-black text-xs shadow-md active:scale-98 transition-transform"
            >
              Sign In with PIN
            </button>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-[var(--border-main)]"></div>
              <span className="flex-shrink mx-3 text-[10px] text-[var(--text-muted)] font-extrabold uppercase">
                New User?
              </span>
              <div className="flex-grow border-t border-[var(--border-main)]"></div>
            </div>

            <button
              type="button"
              onClick={() => {
                nativeService.hapticSelection();
                setAuthScreen('ROLE_SELECTION');
              }}
              className="w-full py-3 rounded-2xl border-2 border-[var(--brand-primary)] text-[var(--brand-primary)] font-extrabold text-xs hover:bg-[var(--brand-primary)]/10 active:scale-98 transition-all"
            >
              Create New Account
            </button>

            {/* Quick Demo Switcher */}
            <div className="pt-2 border-t border-[var(--border-main)]">
              <p className="text-[10px] font-extrabold text-[var(--text-muted)] uppercase mb-2">
                Quick Demo Switcher
              </p>
              <div className="grid grid-cols-3 gap-2">
                {users.slice(0, 3).map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      nativeService.hapticSelection();
                      setCurrentUserById(u.id);
                      closeAuthModal();
                    }}
                    className="p-2 rounded-xl bg-[var(--bg-main)] border border-[var(--border-main)] hover:border-[var(--brand-primary)] text-left transition-colors"
                  >
                    <div className="text-[10px] font-black truncate">{u.fullName}</div>
                    <div className="text-[9px] text-[var(--text-muted)] uppercase">{u.role}</div>
                  </button>
                ))}
              </div>
            </div>
          </form>
        )}

        {/* SCREEN 2: ROLE SELECTION */}
        {authScreen === 'ROLE_SELECTION' && (
          <div className="space-y-3">
            <p className="text-xs text-[var(--text-muted)] text-center">
              Choose your role to start registration.
            </p>

            <button
              type="button"
              onClick={() => {
                nativeService.hapticSelection();
                setSelectedRegisterRole('SHOP');
                setAuthScreen('REGISTER');
              }}
              className="w-full p-4 rounded-2xl bg-[var(--bg-main)] border-2 border-[var(--border-main)] hover:border-[var(--brand-primary)] text-left flex items-center space-x-4 transition-all group"
            >
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500 group-hover:scale-110 transition-transform">
                <Store className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h4 className="font-extrabold text-sm text-[var(--text-main)]">Shop Merchant</h4>
                <p className="text-xs text-[var(--text-muted)]">
                  Request parcel pickups & track deliveries
                </p>
              </div>
              <ArrowRight className="w-5 h-5 text-[var(--text-muted)] group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              type="button"
              onClick={() => {
                nativeService.hapticSelection();
                setSelectedRegisterRole('RIDER');
                setAuthScreen('REGISTER');
              }}
              className="w-full p-4 rounded-2xl bg-[var(--bg-main)] border-2 border-[var(--border-main)] hover:border-[var(--brand-primary)] text-left flex items-center space-x-4 transition-all group"
            >
              <div className="p-3 rounded-xl bg-blue-500/10 text-blue-500 group-hover:scale-110 transition-transform">
                <Bike className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h4 className="font-extrabold text-sm text-[var(--text-main)]">Delivery Rider</h4>
                <p className="text-xs text-[var(--text-muted)]">
                  Fulfill jobs, collect COD cash & earn payouts
                </p>
              </div>
              <ArrowRight className="w-5 h-5 text-[var(--text-muted)] group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              type="button"
              onClick={() => setAuthScreen('LOGIN')}
              className="w-full py-2.5 text-xs text-[var(--text-muted)] font-bold hover:underline text-center"
            >
              Back to Login
            </button>
          </div>
        )}

        {/* SCREEN 3: REGISTER */}
        {authScreen === 'REGISTER' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-3">
            <AppInput
              label="Full Name"
              required
              placeholder="e.g. Mercy Wanjiru"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              variant="outlined"
            />

            <div className="grid grid-cols-2 gap-2">
              <AppInput
                label="Email Address"
                type="email"
                required
                placeholder="mercy@domain.co.ke"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                variant="outlined"
              />

              <AppPhoneInput
                label="Phone Number"
                required
                placeholder="+254 7XX XXX XXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                variant="outlined"
              />
            </div>

            <AppPasswordInput
              label="4-Digit PIN"
              required
              maxLength={4}
              placeholder="••••"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              variant="outlined"
            />

            {/* SHOP ROLE SPECIFIC FIELDS */}
            {selectedRegisterRole === 'SHOP' && (
              <>
                <AppInput
                  label="Business / Shop Name"
                  required
                  placeholder="e.g. Nairobi Fashion Hub"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  variant="outlined"
                />

                <AppInput
                  label="Business Location"
                  required
                  placeholder="e.g. Kimathi Street, Shop 4B"
                  value={businessLocation}
                  onChange={(e) => setBusinessLocation(e.target.value)}
                  variant="outlined"
                />
              </>
            )}

            {/* RIDER ROLE SPECIFIC FIELDS */}
            {selectedRegisterRole === 'RIDER' && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <AppInput
                    label="Vehicle Model"
                    required
                    placeholder="e.g. TVS 125 Motorbike"
                    value={vehicle}
                    onChange={(e) => setVehicle(e.target.value)}
                    variant="outlined"
                  />

                  <AppInput
                    label="Plate Number"
                    required
                    placeholder="KMFB 492A"
                    value={plateNumber}
                    onChange={(e) => setPlateNumber(e.target.value)}
                    variant="outlined"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <AppInput
                    label="National ID"
                    required
                    placeholder="33445566"
                    value={nationalId}
                    onChange={(e) => setNationalId(e.target.value)}
                    variant="outlined"
                  />

                  <AppPhoneInput
                    label="Next of Kin Phone"
                    required
                    placeholder="+254 7XX XXX XXX"
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    variant="outlined"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-neon-blue-purple text-white font-black text-xs shadow-md active:scale-98 transition-transform"
            >
              Continue to OTP Verification
            </button>

            <button
              type="button"
              onClick={() => setAuthScreen('ROLE_SELECTION')}
              className="w-full py-2 text-xs text-[var(--text-muted)] font-bold hover:underline text-center"
            >
              Back to Role Selection
            </button>
          </form>
        )}

        {/* SCREEN 4: OTP VERIFICATION */}
        {authScreen === 'OTP_VERIFICATION' && (
          <form onSubmit={handleOtpSubmit} className="space-y-4 text-center">
            <div className="p-3 rounded-full bg-emerald-500/10 text-emerald-500 w-12 h-12 mx-auto flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>

            <div>
              <p className="text-xs text-[var(--text-muted)]">
                Enter the 6-digit OTP code sent to:
              </p>
              <p className="text-xs font-black text-[var(--text-main)]">
                {otpSession?.email}
              </p>
            </div>

            <AppInput
              label="6-Digit Verification OTP Code"
              required
              maxLength={6}
              placeholder="123456"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
              variant="outlined"
              className="text-center tracking-widest text-lg font-mono"
            />

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-emerald-600 text-white font-black text-xs shadow-md active:scale-98 transition-transform"
            >
              Verify OTP & Complete Account
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                disabled={resendTimer > 0}
                onClick={resendOtpCode}
                className="text-[var(--brand-primary)] font-bold hover:underline disabled:opacity-50 flex items-center space-x-1"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>
                  {resendTimer > 0 ? `Resend code in ${resendTimer}s` : 'Resend OTP Code'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setAuthScreen('LOGIN')}
                className="text-[var(--text-muted)] hover:underline"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* SCREEN 5: FORGOT PIN */}
        {authScreen === 'FORGOT_PASSWORD' && (
          <form onSubmit={handleForgotPasswordSubmit} className="space-y-3.5">
            <p className="text-xs text-[var(--text-muted)]">
              Enter your registered email address to receive a 6-digit reset OTP.
            </p>

            <AppInput
              label="Registered Email"
              type="email"
              required
              placeholder="user@homage.co.ke"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              variant="outlined"
            />

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-neon-blue-purple text-white font-black text-xs shadow-md active:scale-98 transition-transform"
            >
              Send Reset Code
            </button>

            <button
              type="button"
              onClick={() => setAuthScreen('LOGIN')}
              className="w-full py-2 text-xs text-[var(--text-muted)] font-bold hover:underline text-center"
            >
              Back to Login
            </button>
          </form>
        )}

        {/* SCREEN 6: RESET PIN */}
        {authScreen === 'RESET_PASSWORD' && (
          <form onSubmit={handleResetPasswordSubmit} className="space-y-3.5">
            <AppPasswordInput
              label="New 4-Digit PIN"
              required
              maxLength={4}
              placeholder="••••"
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              variant="outlined"
            />

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-emerald-600 text-white font-black text-xs shadow-md active:scale-98 transition-transform"
            >
              Update 4-Digit PIN
            </button>
          </form>
        )}
      </div>
    </BottomSheet>
  );
};
