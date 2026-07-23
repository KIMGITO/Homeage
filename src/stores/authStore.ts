import { create } from 'zustand';
import { Role } from '../types';
import { UserProfile, AuthScreen, OtpSession, AccountStatus } from '../features/auth/types/auth';
import { INITIAL_USERS, generateOtpCode, sendHomageBrandedEmail, generateHomageId } from '../features/auth/services/authService';
import { nativeService } from '../services/nativeService';
import { OfflineCacheService } from '../services/offline/offlineCache';

interface AuthState {
  // Current Session
  currentUser: UserProfile | null;
  currentRole: Role;
  isAuthenticated: boolean;

  // Selected Entities for Shop and Rider contexts
  selectedShopId: string;
  selectedRiderId: string;

  // Registered Users Database (Local & Offline Persistence Cache)
  users: UserProfile[];

  // Auth UI Modal State
  isAuthModalOpen: boolean;
  authScreen: AuthScreen;
  selectedRegisterRole: 'SHOP' | 'RIDER' | null;

  // OTP State
  otpSession: OtpSession | null;
  otpError: string | null;

  // Actions
  initializeOfflineCache: () => Promise<void>;
  openAuthModal: (screen?: AuthScreen) => void;
  closeAuthModal: () => void;
  setAuthScreen: (screen: AuthScreen) => void;
  setSelectedRegisterRole: (role: 'SHOP' | 'RIDER' | null) => void;

  // Core Authentication Flow with 4-digit PIN
  login: (email: string, pin: string) => { success: boolean; error?: string };
  logout: () => void;
  startRegistrationOtp: (data: Partial<UserProfile> & { password?: string; pin?: string }) => { success: boolean; error?: string };
  startForgotPasswordOtp: (email: string) => { success: boolean; error?: string };
  verifyOtpCode: (code: string) => { success: boolean; error?: string };
  resendOtpCode: () => { success: boolean; error?: string };
  resetPasswordWithOtp: (newPin: string) => { success: boolean; error?: string };

  // Profile Management
  updateProfile: (userId: string, updates: Partial<UserProfile>) => void;

  // Dispatcher Management Actions
  approveRider: (riderId: string) => void;
  rejectRider: (riderId: string) => void;
  suspendUser: (userId: string) => void;
  activateUser: (userId: string) => void;
  adminResetPassword: (userId: string) => string;
  createDispatcherAccount: (data: { fullName: string; email: string; phone: string; position: string }) => { success: boolean; error?: string };

  // Helper Switchers
  setCurrentUserById: (userId: string) => void;
  setRole: (role: Role) => void;
  setSelectedShopId: (id: string) => void;
  setSelectedRiderId: (id: string) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  // Defaults initialized with Super Dispatcher
  currentUser: INITIAL_USERS[0],
  currentRole: 'DISPATCHER',
  isAuthenticated: true,

  selectedShopId: 'shop-1',
  selectedRiderId: 'rider-1',

  users: INITIAL_USERS,

  isAuthModalOpen: false,
  authScreen: 'LOGIN',
  selectedRegisterRole: null,

  otpSession: null,
  otpError: null,

  initializeOfflineCache: async () => {
    const cachedUsers = await OfflineCacheService.getCache<UserProfile[]>('users');
    const cachedCurrentUser = await OfflineCacheService.getCache<UserProfile>('currentUser');
    if (cachedUsers && cachedUsers.length > 0) {
      set({ users: cachedUsers });
    }
    if (cachedCurrentUser) {
      set({ currentUser: cachedCurrentUser, currentRole: cachedCurrentUser.role, isAuthenticated: true });
    }
  },

  openAuthModal: (screen = 'LOGIN') =>
    set({
      isAuthModalOpen: true,
      authScreen: screen,
      otpError: null,
    }),

  closeAuthModal: () =>
    set({
      isAuthModalOpen: false,
      otpError: null,
    }),

  setAuthScreen: (screen) => set({ authScreen: screen, otpError: null }),

  setSelectedRegisterRole: (role) => set({ selectedRegisterRole: role }),

  login: (email, pin) => {
    const { users } = get();
    const cleanEmail = email.trim().toLowerCase();
    const foundUser = users.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!foundUser) {
      return { success: false, error: 'No account found with this email address.' };
    }

    if (foundUser.accountStatus === 'SUSPENDED') {
      return { success: false, error: 'Account is suspended. Please contact Dispatcher support.' };
    }

    const updatedUser = { ...foundUser, lastLoginAt: new Date().toISOString() };
    const updatedUsersList = users.map((u) => (u.id === foundUser.id ? updatedUser : u));

    let shopId = get().selectedShopId;
    let riderId = get().selectedRiderId;

    if (foundUser.role === 'SHOP') shopId = foundUser.id;
    if (foundUser.role === 'RIDER') riderId = foundUser.id;

    set({
      currentUser: updatedUser,
      currentRole: foundUser.role,
      isAuthenticated: true,
      users: updatedUsersList,
      selectedShopId: shopId,
      selectedRiderId: riderId,
      isAuthModalOpen: false,
    });

    // Offline caching
    OfflineCacheService.setCache('users', updatedUsersList);
    OfflineCacheService.setCache('currentUser', updatedUser);

    nativeService.hapticNotification('success');
    return { success: true };
  },

  logout: () => {
    set({
      currentUser: null,
      isAuthenticated: false,
      isAuthModalOpen: false,
    });
    OfflineCacheService.setCache('currentUser', null);
    nativeService.hapticImpact('light');
  },

  startRegistrationOtp: (data) => {
    const { users } = get();
    if (!data.email) return { success: false, error: 'Email address is required.' };

    const cleanEmail = data.email.trim().toLowerCase();
    const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    const otpCode = generateOtpCode();
    const now = Date.now();

    const session: OtpSession = {
      email: cleanEmail,
      code: otpCode,
      purpose: 'REGISTRATION',
      expiresAt: now + 5 * 60 * 1000,
      resendAvailableAt: now + 30 * 1000,
      tempRegistrationData: data,
    };

    set({
      otpSession: session,
      authScreen: 'OTP_VERIFICATION',
      otpError: null,
    });

    sendHomageBrandedEmail(cleanEmail, 'Homage Logistics Registration OTP Code', otpCode, 'REGISTRATION');
    return { success: true };
  },

  startForgotPasswordOtp: (email) => {
    const { users } = get();
    const cleanEmail = email.trim().toLowerCase();
    const user = users.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!user) {
      return { success: false, error: 'No account found with this email address.' };
    }

    const otpCode = generateOtpCode();
    const now = Date.now();

    const session: OtpSession = {
      email: cleanEmail,
      code: otpCode,
      purpose: 'FORGOT_PASSWORD',
      expiresAt: now + 5 * 60 * 1000,
      resendAvailableAt: now + 30 * 1000,
    };

    set({
      otpSession: session,
      authScreen: 'OTP_VERIFICATION',
      otpError: null,
    });

    sendHomageBrandedEmail(cleanEmail, 'Homage Logistics PIN Reset Security Code', otpCode, 'FORGOT_PASSWORD');
    return { success: true };
  },

  verifyOtpCode: (enteredCode) => {
    const { otpSession, users } = get();
    if (!otpSession) return { success: false, error: 'No active OTP session found.' };

    if (Date.now() > otpSession.expiresAt) {
      set({ otpError: 'OTP code has expired. Please request a new one.' });
      return { success: false, error: 'OTP code has expired. Please request a new one.' };
    }

    if (enteredCode.trim() !== otpSession.code) {
      set({ otpError: 'Invalid OTP code. Please check your email and try again.' });
      return { success: false, error: 'Invalid OTP code.' };
    }

    // Code matches!
    if (otpSession.purpose === 'REGISTRATION') {
      const reg = otpSession.tempRegistrationData || {};
      const newUserId = `${reg.role?.toLowerCase() || 'usr'}-${Date.now().toString().slice(-4)}`;

      const accountStatus: AccountStatus =
        reg.role === 'RIDER' ? 'PENDING_VERIFICATION' : 'ACTIVE';

      const role = reg.role || 'SHOP';
      const newUser: UserProfile = {
        id: newUserId,
        homageId: generateHomageId(role),
        email: otpSession.email,
        fullName: reg.fullName || 'New User',
        phone: reg.phone || '+254 700 000 000',
        role: reg.role || 'SHOP',
        accountStatus,
        isEmailVerified: true,
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),

        businessName: reg.businessName,
        businessLocation: reg.businessLocation,
        contactPerson: reg.fullName,

        nationalId: reg.nationalId,
        vehicle: reg.vehicle || 'Motorbike',
        plateNumber: reg.plateNumber || 'KMDB 000A',
        emergencyContact: reg.emergencyContact,
        paymentModel: 'COMMISSION',
        commissionRate: 20,
      };

      const updatedUsers = [...users, newUser];

      set({
        users: updatedUsers,
        currentUser: newUser,
        currentRole: newUser.role,
        isAuthenticated: true,
        selectedShopId: newUser.role === 'SHOP' ? newUser.id : get().selectedShopId,
        selectedRiderId: newUser.role === 'RIDER' ? newUser.id : get().selectedRiderId,
        otpSession: null,
        otpError: null,
        isAuthModalOpen: false,
      });

      OfflineCacheService.setCache('users', updatedUsers);
      OfflineCacheService.setCache('currentUser', newUser);

      nativeService.hapticNotification('success');
      return { success: true };
    } else if (otpSession.purpose === 'FORGOT_PASSWORD') {
      set({
        authScreen: 'RESET_PASSWORD',
        otpError: null,
      });
      return { success: true };
    }

    return { success: false, error: 'Unknown OTP action.' };
  },

  resendOtpCode: () => {
    const { otpSession } = get();
    if (!otpSession) return { success: false, error: 'No active session.' };

    const now = Date.now();
    if (now < otpSession.resendAvailableAt) {
      const waitSeconds = Math.ceil((otpSession.resendAvailableAt - now) / 1000);
      return { success: false, error: `Please wait ${waitSeconds}s before requesting a new OTP.` };
    }

    const newCode = generateOtpCode();
    const updatedSession: OtpSession = {
      ...otpSession,
      code: newCode,
      expiresAt: now + 5 * 60 * 1000,
      resendAvailableAt: now + 30 * 1000,
    };

    set({ otpSession: updatedSession, otpError: null });

    sendHomageBrandedEmail(otpSession.email, 'Homage Logistics Resent OTP Code', newCode, otpSession.purpose);
    return { success: true };
  },

  resetPasswordWithOtp: (newPin) => {
    const { otpSession, users } = get();
    if (!otpSession || otpSession.purpose !== 'FORGOT_PASSWORD') {
      return { success: false, error: 'Invalid reset session.' };
    }

    const user = users.find((u) => u.email.toLowerCase() === otpSession.email.toLowerCase());
    if (!user) return { success: false, error: 'User not found.' };

    set({
      otpSession: null,
      isAuthModalOpen: false,
      otpError: null,
    });

    nativeService.hapticNotification('success');
    return { success: true };
  },

  updateProfile: (userId, updates) => {
    const { users, currentUser } = get();
    const updatedList = users.map((u) => (u.id === userId ? { ...u, ...updates } : u));
    const updatedCurrent = currentUser?.id === userId ? { ...currentUser, ...updates } : currentUser;

    set({ users: updatedList, currentUser: updatedCurrent });
    OfflineCacheService.setCache('users', updatedList);
    if (updatedCurrent) OfflineCacheService.setCache('currentUser', updatedCurrent);
    nativeService.hapticImpact('medium');
  },

  approveRider: (riderId) => {
    const { users } = get();
    const updated = users.map((u) =>
      u.id === riderId ? { ...u, accountStatus: 'APPROVED' as AccountStatus } : u
    );
    set({ users: updated });
    OfflineCacheService.setCache('users', updated);
    nativeService.hapticNotification('success');
  },

  rejectRider: (riderId) => {
    const { users } = get();
    const updated = users.map((u) =>
      u.id === riderId ? { ...u, accountStatus: 'REJECTED' as AccountStatus } : u
    );
    set({ users: updated });
    OfflineCacheService.setCache('users', updated);
    nativeService.hapticNotification('warning');
  },

  suspendUser: (userId) => {
    const { users } = get();
    const updated = users.map((u) =>
      u.id === userId ? { ...u, accountStatus: 'SUSPENDED' as AccountStatus } : u
    );
    set({ users: updated });
    OfflineCacheService.setCache('users', updated);
    nativeService.hapticNotification('warning');
  },

  activateUser: (userId) => {
    const { users } = get();
    const updated = users.map((u) =>
      u.id === userId ? { ...u, accountStatus: 'ACTIVE' as AccountStatus } : u
    );
    set({ users: updated });
    OfflineCacheService.setCache('users', updated);
    nativeService.hapticNotification('success');
  },

  adminResetPassword: (userId) => {
    const tempPin = `${Math.floor(1000 + Math.random() * 9000)}`;
    const { users } = get();
    const targetUser = users.find((u) => u.id === userId);
    if (targetUser) {
      sendHomageBrandedEmail(
        targetUser.email,
        'Your Homage Account Security PIN Has Been Reset',
        tempPin,
        'FORGOT_PASSWORD'
      );
    }
    nativeService.hapticNotification('success');
    return tempPin;
  },

  createDispatcherAccount: (data) => {
    const { users } = get();
    const cleanEmail = data.email.trim().toLowerCase();
    const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      return { success: false, error: 'A user with this email already exists.' };
    }

    const newDispatcher: UserProfile = {
      id: `dsp-${Date.now().toString().slice(-4)}`,
      homageId: generateHomageId('DISPATCHER'),
      email: cleanEmail,
      fullName: data.fullName,
      phone: data.phone,
      role: 'DISPATCHER',
      accountStatus: 'ACTIVE',
      isEmailVerified: true,
      staffNumber: `DSP-${Math.floor(100 + Math.random() * 900)}`,
      position: data.position || 'Logistics Dispatcher',
      createdAt: new Date().toISOString(),
    };

    const updated = [...users, newDispatcher];
    set({ users: updated });
    OfflineCacheService.setCache('users', updated);
    nativeService.hapticNotification('success');
    return { success: true };
  },

  setCurrentUserById: (userId) => {
    const { users } = get();
    const user = users.find((u) => u.id === userId);
    if (!user) return;

    let shopId = get().selectedShopId;
    let riderId = get().selectedRiderId;

    if (user.role === 'SHOP') shopId = user.id;
    if (user.role === 'RIDER') riderId = user.id;

    set({
      currentUser: user,
      currentRole: user.role,
      isAuthenticated: true,
      selectedShopId: shopId,
      selectedRiderId: riderId,
    });
    OfflineCacheService.setCache('currentUser', user);
    nativeService.hapticImpact('light');
  },

  setRole: (role) => {
    const { users, currentUser } = get();
    let matchingUser = users.find((u) => u.role === role);
    if (currentUser && currentUser.role === role) {
      matchingUser = currentUser;
    }

    set({
      currentRole: role,
      currentUser: matchingUser || null,
      isAuthenticated: !!matchingUser,
    });
  },

  setSelectedShopId: (id) => set({ selectedShopId: id }),
  setSelectedRiderId: (id) => set({ selectedRiderId: id }),
}));
