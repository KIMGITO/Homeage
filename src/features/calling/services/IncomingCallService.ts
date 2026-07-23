import { useIncomingCallStore } from '../stores/incomingCallStore';
import { RingtoneService } from '../../../services/RingtoneService';

class IncomingCallService {
  startRingtone(userId?: string): void {
    useIncomingCallStore.getState().setRingtonePlaying(true);
    RingtoneService.startRingtone(userId);
  }

  stopRingtone(): void {
    useIncomingCallStore.getState().setRingtonePlaying(false);
    RingtoneService.stopRingtone();
  }

  toggleMute(): boolean {
    return RingtoneService.toggleMuteRingtone();
  }
}

export const incomingCallService = new IncomingCallService();
