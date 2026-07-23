import { create } from 'zustand';
import { DeviceToken } from '../types/communication';
import { DeviceService } from '../services/DeviceService';
import { FirebaseService } from '../services/FirebaseService';

interface DeviceState {
  currentToken: DeviceToken | null;
  fcmToken: string | null;
  isRegistered: boolean;

  initializeDevice: (userId: string) => Promise<void>;
  registerDevice: (userId: string, token: string, platform: 'ios' | 'android' | 'web') => Promise<void>;
  unregisterDevice: (userId: string) => Promise<void>;
}

export const useDeviceStore = create<DeviceState>((set) => ({
  currentToken: null,
  fcmToken: null,
  isRegistered: false,

  initializeDevice: async (userId) => {
    const stored = DeviceService.getStoredToken(userId);
    if (stored) {
      set({ currentToken: stored, fcmToken: stored.token, isRegistered: true });
    } else {
      const token = await FirebaseService.initializeFCM(userId);
      const reg = DeviceService.getStoredToken(userId);
      set({ currentToken: reg, fcmToken: token, isRegistered: true });
    }
  },

  registerDevice: async (userId, token, platform) => {
    const reg = await DeviceService.registerDeviceToken(userId, token, platform);
    set({ currentToken: reg, fcmToken: token, isRegistered: true });
  },

  unregisterDevice: async (userId) => {
    await DeviceService.removeDeviceToken(userId);
    set({ currentToken: null, fcmToken: null, isRegistered: false });
  },
}));
