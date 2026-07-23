import { nativeService } from './nativeService';

export type AudioRouteType = 'EARPIECE' | 'SPEAKER' | 'BLUETOOTH' | 'HEADSET';

class CallAudioServiceClass {
  private currentRoute: AudioRouteType = 'SPEAKER';
  private isMicMuted: boolean = false;

  setAudioRoute(route: AudioRouteType): void {
    this.currentRoute = route;
    nativeService.hapticImpact('light');
    nativeService.showToast(`Audio output switched to ${route.toLowerCase()}`);
  }

  getAudioRoute(): AudioRouteType {
    return this.currentRoute;
  }

  setMicMuted(muted: boolean): void {
    this.isMicMuted = muted;
    nativeService.hapticImpact('light');
    nativeService.showToast(muted ? 'Microphone muted' : 'Microphone unmuted');
  }

  isMicrophoneMuted(): boolean {
    return this.isMicMuted;
  }

  vibrateCallEvent(event: 'CONNECTED' | 'DISCONNECTED' | 'HELD'): void {
    if (event === 'CONNECTED') {
      nativeService.hapticNotification('success');
    } else if (event === 'DISCONNECTED') {
      nativeService.hapticImpact('heavy');
    } else if (event === 'HELD') {
      nativeService.hapticImpact('medium');
    }
  }
}

export const CallAudioService = new CallAudioServiceClass();
