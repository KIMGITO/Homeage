import { ToastService } from './ToastService';
import { initializeFirebaseFCM, subscribeForegroundMessages } from '../../../services/firebase/firebaseClient';
import { supabase } from '../../../services/supabaseClient';

export const FirebaseService = {
  initializeFCM: async (userId: string): Promise<string | null> => {
    const token = await initializeFirebaseFCM(userId);
    
    // Subscribe to foreground messages for real-time in-app toasts
    subscribeForegroundMessages((payload) => {
      if (payload?.notification) {
        FirebaseService.handleForegroundMessage({
          title: payload.notification.title || 'New Notification',
          body: payload.notification.body || '',
          deepLink: payload.data?.deepLink,
          type: payload.data?.type,
        });
      }
    });

    return token;
  },

  handleForegroundMessage: (payload: { title: string; body: string; deepLink?: string; type?: string }) => {
    ToastService.info(payload.title, payload.body, 'View', () => {
      if (payload.deepLink) {
        window.location.hash = payload.deepLink;
      }
    });
  },

  sendPushToUser: async (userId: string, title: string, body: string, payload?: Record<string, any>): Promise<boolean> => {
    try {
      const { data, error } = await supabase.functions.invoke('send-push', {
        body: { userId, title, body, payload },
      });
      if (error) throw error;
      return data?.success ?? true;
    } catch (e) {
      console.error('Failed to send FCM push via Edge Function', e);
      return false;
    }
  },
};
