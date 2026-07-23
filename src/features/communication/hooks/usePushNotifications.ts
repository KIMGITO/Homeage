import { useEffect } from 'react';
import { useDeviceStore } from '../stores/deviceStore';
import { useAuthStore } from '../../../stores/authStore';

export function usePushNotifications() {
  const { currentUser } = useAuthStore();
  const { currentToken, fcmToken, isRegistered, initializeDevice } = useDeviceStore();

  useEffect(() => {
    if (currentUser?.id) {
      initializeDevice(currentUser.id);
    }
  }, [currentUser?.id]);

  return {
    currentToken,
    fcmToken,
    isRegistered,
  };
}
