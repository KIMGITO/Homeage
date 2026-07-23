import { nativeService } from './nativeService';
import { NotificationPreferenceService } from './NotificationPreferenceService';

class RingtoneServiceClass {
  private audioElement: HTMLAudioElement | null = null;
  private audioContext: AudioContext | null = null;
  private isRinging: boolean = false;
  private ringInterval: any = null;
  private vibrateInterval: any = null;
  private isMuted: boolean = false;

  startRingtone(userId?: string): void {
    if (this.isRinging) return;

    if (userId) {
      const prefs = NotificationPreferenceService.getPreferences(userId);
      if (prefs.doNotDisturb) {
        return; // Respect Do Not Disturb
      }
    }

    this.isRinging = true;
    this.isMuted = false;

    // Start vibration loop if enabled
    this.startVibrationLoop();

    // Try HTML5 Audio looping playback first
    try {
      this.audioElement = new Audio('/assets/sounds/ringtone.mp3');
      this.audioElement.loop = true;
      this.audioElement.volume = 0.9;

      const playPromise = this.audioElement.play();
      if (playPromise) {
        playPromise.catch(() => {
          // If HTML5 audio is blocked by user interaction gesture requirement, fallback to Web Audio API pulse loop
          this.startWebAudioRingtone();
        });
      }
    } catch {
      this.startWebAudioRingtone();
    }
  }

  private startWebAudioRingtone(): void {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      this.audioContext = new AudioCtx();
      this.playDualTonePulse();

      this.ringInterval = setInterval(() => {
        if (this.isRinging && !this.isMuted) {
          this.playDualTonePulse();
        }
      }, 3000);
    } catch (e) {
      console.warn('Ringtone Web Audio fallback failed:', e);
    }
  }

  private playDualTonePulse(): void {
    if (!this.audioContext || this.isMuted) return;
    try {
      const now = this.audioContext.currentTime;
      const osc1 = this.audioContext.createOscillator();
      const osc2 = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();

      osc1.frequency.setValueAtTime(440, now);
      osc2.frequency.setValueAtTime(480, now);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.05);
      gain.gain.setValueAtTime(0.2, now + 1.8);
      gain.gain.linearRampToValueAtTime(0, now + 2.0);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.audioContext.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 2.0);
      osc2.stop(now + 2.0);
    } catch {
      // Audio context may be closed
    }
  }

  private startVibrationLoop(): void {
    if (this.vibrateInterval) clearInterval(this.vibrateInterval);

    const triggerVibe = () => {
      if (this.isRinging) {
        nativeService.hapticNotification('warning');
      }
    };

    triggerVibe();
    this.vibrateInterval = setInterval(triggerVibe, 1500);
  }

  toggleMuteRingtone(): boolean {
    this.isMuted = !this.isMuted;
    if (this.audioElement) {
      this.audioElement.muted = this.isMuted;
    }
    if (this.isMuted && this.vibrateInterval) {
      clearInterval(this.vibrateInterval);
      this.vibrateInterval = null;
    }
    return this.isMuted;
  }

  stopRingtone(): void {
    this.isRinging = false;
    this.isMuted = false;

    if (this.vibrateInterval) {
      clearInterval(this.vibrateInterval);
      this.vibrateInterval = null;
    }

    if (this.ringInterval) {
      clearInterval(this.ringInterval);
      this.ringInterval = null;
    }

    if (this.audioElement) {
      try {
        this.audioElement.pause();
        this.audioElement.currentTime = 0;
      } catch {}
      this.audioElement = null;
    }

    if (this.audioContext) {
      try {
        this.audioContext.close();
      } catch {}
      this.audioContext = null;
    }
  }
}

export const RingtoneService = new RingtoneServiceClass();
