import { NotificationPreferences, CategoryPreference } from '../features/communication/types/communication';

const STORAGE_KEY = 'homage_notification_preferences_v2';

export const DEFAULT_CATEGORY_SETTINGS: Record<string, CategoryPreference> = {
  'New Messages': { enabled: true, soundEnabled: true, vibrationEnabled: true, popupEnabled: true, soundTone: 'message' },
  'New Deliveries': { enabled: true, soundEnabled: true, vibrationEnabled: true, popupEnabled: true, soundTone: 'delivery_request' },
  'Rider Assignments': { enabled: true, soundEnabled: true, vibrationEnabled: true, popupEnabled: true, soundTone: 'delivery_request' },
  'Call Notifications': { enabled: true, soundEnabled: true, vibrationEnabled: true, popupEnabled: true, soundTone: 'ringtone' },
  'Missed Calls': { enabled: true, soundEnabled: true, vibrationEnabled: true, popupEnabled: true, soundTone: 'missed_call' },
  'Delivery Updates': { enabled: true, soundEnabled: true, vibrationEnabled: true, popupEnabled: true, soundTone: 'success' },
  'Wallet Updates': { enabled: true, soundEnabled: true, vibrationEnabled: true, popupEnabled: true, soundTone: 'success' },
  'System Alerts': { enabled: true, soundEnabled: true, vibrationEnabled: true, popupEnabled: true, soundTone: 'warning' },
  'Promotional Messages': { enabled: false, soundEnabled: false, vibrationEnabled: false, popupEnabled: false, soundTone: 'message' },
};

export const DEFAULT_PREFERENCES: NotificationPreferences = {
  userId: 'usr-default',
  masterEnabled: true,
  messagesEnabled: true,
  deliveriesEnabled: true,
  walletEnabled: true,
  bonusesEnabled: true,
  systemAlertsEnabled: true,
  announcementsEnabled: true,
  marketingEnabled: false,
  emailNotifications: true,
  pushNotifications: true,
  inAppNotifications: true,
  soundEnabled: true,
  vibrationEnabled: true,
  quietHoursEnabled: false,
  quietHoursStart: '22:00',
  quietHoursEnd: '07:00',
  doNotDisturb: false,
  categorySettings: DEFAULT_CATEGORY_SETTINGS,
};

export const NotificationPreferenceService = {
  getPreferences: (userId: string): NotificationPreferences => {
    try {
      const raw = localStorage.getItem(`${STORAGE_KEY}_${userId}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          ...DEFAULT_PREFERENCES,
          ...parsed,
          categorySettings: {
            ...DEFAULT_CATEGORY_SETTINGS,
            ...(parsed.categorySettings || {}),
          },
          userId,
        };
      }
    } catch {
      // Fall back
    }
    return { ...DEFAULT_PREFERENCES, userId, categorySettings: DEFAULT_CATEGORY_SETTINGS };
  },

  savePreferences: (preferences: NotificationPreferences): void => {
    try {
      localStorage.setItem(`${STORAGE_KEY}_${preferences.userId}`, JSON.stringify(preferences));
    } catch (e) {
      console.error('Failed to save notification preferences', e);
    }
  },

  isCategorySoundEnabled: (userId: string, categoryName: string): boolean => {
    const prefs = NotificationPreferenceService.getPreferences(userId);
    if (!prefs.masterEnabled || !prefs.soundEnabled || prefs.doNotDisturb) return false;
    const cat = prefs.categorySettings?.[categoryName];
    if (cat) return cat.enabled && cat.soundEnabled;
    return true;
  },

  getCategoryTone: (userId: string, categoryName: string): string => {
    const prefs = NotificationPreferenceService.getPreferences(userId);
    const cat = prefs.categorySettings?.[categoryName];
    return cat?.soundTone || 'message';
  },

  shouldDeliverNotification: (
    userOrPrefs: string | NotificationPreferences,
    type?: string,
    channel?: string
  ): boolean => {
    const prefs =
      typeof userOrPrefs === 'string'
        ? NotificationPreferenceService.getPreferences(userOrPrefs)
        : userOrPrefs;

    if (!prefs || !prefs.masterEnabled) return false;

    // Check quiet hours
    if (prefs.quietHoursEnabled) {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const [startH, startM] = (prefs.quietHoursStart || '22:00').split(':').map(Number);
      const [endH, endM] = (prefs.quietHoursEnd || '07:00').split(':').map(Number);
      const startMinutes = startH * 60 + startM;
      const endMinutes = endH * 60 + endM;

      if (startMinutes < endMinutes) {
        if (currentMinutes >= startMinutes && currentMinutes <= endMinutes) return false;
      } else {
        if (currentMinutes >= startMinutes || currentMinutes <= endMinutes) return false;
      }
    }

    return true;
  },
};
