import { DeviceToken } from '../types/communication';

const DEVICE_KEY = 'homage_device_token';

export const DeviceService = {
  getStoredToken: (userId: string): DeviceToken | null => {
    try {
      const raw = localStorage.getItem(`${DEVICE_KEY}_${userId}`);
      if (raw) return JSON.parse(raw);
    } catch {
      // Ignore
    }
    return null;
  },

  registerDeviceToken: async (userId: string, token: string, platform: 'ios' | 'android' | 'web'): Promise<DeviceToken> => {
    const device: DeviceToken = {
      id: `dev-${Date.now()}`,
      userId,
      token,
      platform,
      deviceModel: navigator.userAgent.includes('Mobile') ? 'Mobile Browser / Native Shell' : 'Desktop Browser',
      osVersion: 'Web-Capacitor 1.0',
      isActive: true,
      lastUsedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(`${DEVICE_KEY}_${userId}`, JSON.stringify(device));
    } catch (e) {
      console.error('Failed to store device token', e);
    }

    return device;
  },

  removeDeviceToken: async (userId: string): Promise<boolean> => {
    try {
      localStorage.removeItem(`${DEVICE_KEY}_${userId}`);
      return true;
    } catch {
      return false;
    }
  },
};
