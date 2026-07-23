import { useEffect } from 'react';
import { usePresenceStore } from '../stores/presenceStore';
import { useAuthStore } from '../../../stores/authStore';

export function usePresence() {
  const { currentUser, currentRole } = useAuthStore();
  const { getUserPresence, setPresence, startTyping, stopTyping, getTypingUsers } = usePresenceStore();

  useEffect(() => {
    if (currentUser?.id) {
      setPresence(currentUser.id, 'ONLINE', currentRole);

      const handleBeforeUnload = () => {
        setPresence(currentUser.id, 'OFFLINE', currentRole);
      };

      window.addEventListener('beforeunload', handleBeforeUnload);
      return () => {
        window.removeEventListener('beforeunload', handleBeforeUnload);
      };
    }
  }, [currentUser?.id, currentRole, setPresence]);

  return {
    getUserPresence,
    setPresence,
    startTyping,
    stopTyping,
    getTypingUsers,
  };
}
