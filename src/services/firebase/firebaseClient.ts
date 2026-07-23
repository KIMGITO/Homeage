import { initializeApp, getApps, getApp } from 'firebase/app';
import { getMessaging, getToken, onMessage, isSupported } from 'firebase/messaging';
import { PushNotifications } from '@capacitor/push-notifications';
import { Device } from '@capacitor/device';
import { supabase } from '../supabaseClient';

const meta = import.meta as any;
const firebaseConfig = {
  apiKey: meta.env?.VITE_FIREBASE_API_KEY || 'AIzaSyPlaceholderKey123456789',
  authDomain: meta.env?.VITE_FIREBASE_AUTH_DOMAIN || 'homage-logistics.firebaseapp.com',
  projectId: meta.env?.VITE_FIREBASE_PROJECT_ID || 'homage-logistics',
  storageBucket: meta.env?.VITE_FIREBASE_STORAGE_BUCKET || 'homage-logistics.appspot.com',
  messagingSenderId: meta.env?.VITE_FIREBASE_MESSAGING_SENDER_ID || '123456789012',
  appId: meta.env?.VITE_FIREBASE_APP_ID || '1:123456789012:web:abcdef1234567890',
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const initializeFirebaseFCM = async (userId: string): Promise<string | null> => {
  try {
    const info = await Device.getInfo();
    const isNative = info.platform === 'android' || info.platform === 'ios';

    if (isNative) {
      const perm = await PushNotifications.requestPermissions();
      if (perm.receive === 'granted') {
        await PushNotifications.register();
        return new Promise((resolve) => {
          PushNotifications.addListener('registration', async (token) => {
            await registerDeviceWithBackend(userId, token.value, info.platform as 'android' | 'ios');
            resolve(token.value);
          });
          PushNotifications.addListener('registrationError', (err) => {
            console.error('Capacitor Push Registration Error:', err);
            resolve(null);
          });
        });
      }
    } else {
      const supported = await isSupported();
      if (supported) {
        const messaging = getMessaging(app);
        const token = await getToken(messaging, {
          vapidKey: meta.env?.VITE_FIREBASE_VAPID_KEY || undefined,
        });
        if (token) {
          await registerDeviceWithBackend(userId, token, 'web');
          return token;
        }
      }
    }
  } catch (error) {
    console.warn('Firebase FCM initialization warning:', error);
  }
  return null;
};

const registerDeviceWithBackend = async (userId: string, token: string, platform: 'android' | 'ios' | 'web') => {
  try {
    await supabase.functions.invoke('register-device', {
      body: { userId, token, platform },
    });
  } catch (err) {
    console.error('Failed to register device token with Supabase Edge function', err);
  }
};

export const subscribeForegroundMessages = async (callback: (payload: any) => void) => {
  try {
    const supported = await isSupported();
    if (supported) {
      const messaging = getMessaging(app);
      return onMessage(messaging, (payload) => {
        callback(payload);
      });
    }
  } catch (err) {
    console.warn('Foreground message subscription error:', err);
  }
};
