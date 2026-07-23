import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { Clipboard } from '@capacitor/clipboard';
import { Share } from '@capacitor/share';
import { Preferences } from '@capacitor/preferences';
import { Device } from '@capacitor/device';
import { Network } from '@capacitor/network';
import { StatusBar, Style } from '@capacitor/status-bar';
import { permissionManager, PermissionType } from './native/PermissionManager';

export const nativeService = {
  // Haptic feedback
  hapticImpact: async (style: 'light' | 'medium' | 'heavy' = 'light') => {
    try {
      const capacitorStyle = 
        style === 'light' ? ImpactStyle.Light : 
        style === 'medium' ? ImpactStyle.Medium : ImpactStyle.Heavy;
      await Haptics.impact({ style: capacitorStyle });
    } catch {
      if ('vibrate' in navigator) {
        const duration = style === 'light' ? 10 : style === 'medium' ? 20 : 35;
        navigator.vibrate(duration);
      }
    }
  },

  hapticSelection: async () => {
    try {
      await Haptics.selectionStart();
    } catch {
      if ('vibrate' in navigator) {
        navigator.vibrate(8);
      }
    }
  },

  hapticNotification: async (type: 'success' | 'warning' | 'error' = 'success') => {
    try {
      const capType = 
        type === 'success' ? NotificationType.Success : 
        type === 'warning' ? NotificationType.Warning : NotificationType.Error;
      await Haptics.notification({ type: capType });
    } catch {
      if ('vibrate' in navigator) {
        const pattern = type === 'success' ? [15, 30, 15] : type === 'warning' ? [30, 50, 30] : [50, 50, 50];
        navigator.vibrate(pattern);
      }
    }
  },

  // Toast message
  showToast: (text: string) => {
    nativeService.hapticImpact('light');
    window.dispatchEvent(new CustomEvent('app:toast', { detail: { text } }));
  },

  // Clipboard
  copyToClipboard: async (text: string): Promise<boolean> => {
    try {
      await Clipboard.write({ string: text });
      nativeService.showToast(`Copied to clipboard`);
      return true;
    } catch {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        nativeService.showToast(`Copied to clipboard`);
        return true;
      }
    }
    return false;
  },

  // Native Share
  shareContent: async (title: string, text: string, url?: string): Promise<boolean> => {
    try {
      await Share.share({ title, text, url, dialogTitle: title });
      return true;
    } catch {
      if (navigator.share) {
        await navigator.share({ title, text, url });
        return true;
      }
    }
    return await nativeService.copyToClipboard(`${title}: ${text} ${url || ''}`);
  },

  // Storage / Preferences
  getStoredItem: async (key: string): Promise<string | null> => {
    try {
      const { value } = await Preferences.get({ key });
      if (value !== null) return value;
    } catch {}
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },

  setStoredItem: async (key: string, value: string): Promise<void> => {
    try {
      await Preferences.set({ key, value });
    } catch {}
    try {
      localStorage.setItem(key, value);
    } catch {}
  },

  removeStoredItem: async (key: string): Promise<void> => {
    try {
      await Preferences.remove({ key });
    } catch {}
    try {
      localStorage.removeItem(key);
    } catch {}
  },

  // Device & Network info
  getDeviceInfo: async () => {
    try {
      return await Device.getInfo();
    } catch {
      return { platform: 'web', model: 'Browser' };
    }
  },

  getNetworkStatus: async () => {
    try {
      return await Network.getStatus();
    } catch {
      return { connected: navigator.onLine, connectionType: 'unknown' };
    }
  },

  // Permission helper
  requestPermission: (type: PermissionType) => permissionManager.requestPermission(type),
  getPermissionExplanation: (type: PermissionType) => permissionManager.getExplanation(type),
};
