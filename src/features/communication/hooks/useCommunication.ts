import { useEffect } from 'react';
import { useAuthStore } from '../../../stores/authStore';
import { useNotificationStore } from '../stores/notificationStore';
import { useConversationStore } from '../stores/conversationStore';
import { usePreferenceStore } from '../stores/preferenceStore';
import { useDeviceStore } from '../stores/deviceStore';

export function useCommunication() {
  const { currentUser, currentRole } = useAuthStore();
  const userId = currentUser?.id || 'usr-guest';

  const notificationStore = useNotificationStore();
  const conversationStore = useConversationStore();
  const preferenceStore = usePreferenceStore();
  const deviceStore = useDeviceStore();

  useEffect(() => {
    if (userId) {
      notificationStore.loadNotifications(userId);
      conversationStore.loadConversations(userId, currentRole);
      preferenceStore.loadPreferences(userId);
      deviceStore.initializeDevice(userId);
    }
  }, [userId, currentRole]);

  return {
    userId,
    currentRole,
    notifications: notificationStore.notifications,
    unreadNotificationsCount: notificationStore.unreadCount,
    conversations: conversationStore.conversations,
    activeConversationId: conversationStore.activeConversationId,
    setActiveConversationId: conversationStore.setActiveConversationId,
    preferences: preferenceStore.preferences,
    updatePreferences: preferenceStore.updatePreferences,
  };
}
