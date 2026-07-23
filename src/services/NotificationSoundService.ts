import { nativeService } from './nativeService';
import { NotificationPreferenceService } from './NotificationPreferenceService';

export type SoundType =
  | 'delivery_request'
  | 'message'
  | 'ringtone'
  | 'missed_call'
  | 'success'
  | 'error'
  | 'warning';

class NotificationSoundServiceClass {
  private audioCache: Map<string, HTMLAudioElement> = new Map();

  constructor() {
    // Preload audio files if environment allows
    if (typeof window !== 'undefined') {
      ['delivery_request', 'message', 'ringtone', 'missed_call', 'success', 'error', 'warning'].forEach((sound) => {
        const ext = sound === 'ringtone' ? 'mp3' : 'wav';
        const audio = new Audio(`/assets/sounds/${sound}.${ext}`);
        audio.preload = 'auto';
        this.audioCache.set(sound, audio);
      });
    }
  }

  /**
   * Play a specific sound by name or type
   */
  playSound(soundName: SoundType | string, userId?: string, category?: string): void {
    if (typeof window === 'undefined') return;

    // Check notification preferences if userId provided
    if (userId && category) {
      const prefs = NotificationPreferenceService.getPreferences(userId);
      if (!prefs.masterEnabled || !prefs.soundEnabled || prefs.doNotDisturb) {
        return;
      }
      if (category && !NotificationPreferenceService.isCategorySoundEnabled(userId, category)) {
        return;
      }
      if (prefs.vibrationEnabled) {
        nativeService.hapticImpact('medium');
      }
    }

    const soundKey = soundName.replace(/\.(wav|mp3)$/, '');
    const ext = soundKey === 'ringtone' ? 'mp3' : 'wav';
    const filePath = `/assets/sounds/${soundKey}.${ext}`;

    try {
      const cachedAudio = this.audioCache.get(soundKey);
      if (cachedAudio) {
        const clone = cachedAudio.cloneNode() as HTMLAudioElement;
        clone.currentTime = 0;
        clone.volume = 0.85;
        clone.play().catch(() => {
          // Fallback to Web Audio synthesis if browser policy blocks HTML5 Audio play
          this.synthesizeSound(soundKey);
        });
      } else {
        const audio = new Audio(filePath);
        audio.volume = 0.85;
        audio.play().catch(() => {
          this.synthesizeSound(soundKey);
        });
      }
    } catch {
      this.synthesizeSound(soundKey);
    }
  }

  /**
   * Web Audio API Synthesizer fallback for reliable instant tone generation
   */
  private synthesizeSound(soundKey: string): void {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      switch (soundKey) {
        case 'delivery_request': {
          this.playBeep(ctx, 587.33, now, 0.15, 'sine');
          this.playBeep(ctx, 880, now + 0.15, 0.2, 'sine');
          break;
        }
        case 'message': {
          this.playBeep(ctx, 523.25, now, 0.08, 'sine');
          this.playBeep(ctx, 659.25, now + 0.08, 0.12, 'sine');
          break;
        }
        case 'success': {
          this.playBeep(ctx, 523.25, now, 0.08, 'triangle');
          this.playBeep(ctx, 659.25, now + 0.08, 0.08, 'triangle');
          this.playBeep(ctx, 783.99, now + 0.16, 0.2, 'triangle');
          break;
        }
        case 'error': {
          this.playBeep(ctx, 180, now, 0.15, 'sawtooth');
          this.playBeep(ctx, 140, now + 0.15, 0.25, 'sawtooth');
          break;
        }
        case 'warning': {
          this.playBeep(ctx, 440, now, 0.12, 'square');
          this.playBeep(ctx, 440, now + 0.18, 0.15, 'square');
          break;
        }
        case 'missed_call': {
          this.playBeep(ctx, 440, now, 0.15, 'sine');
          this.playBeep(ctx, 330, now + 0.18, 0.25, 'sine');
          break;
        }
        default: {
          this.playBeep(ctx, 523.25, now, 0.15, 'sine');
        }
      }
    } catch {
      // Ignore
    }
  }

  private playBeep(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType = 'sine'
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.2, startTime + 0.02);
    gain.gain.setValueAtTime(0.2, startTime + duration - 0.02);
    gain.gain.linearRampToValueAtTime(0, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration);
  }
}

export const NotificationSoundService = new NotificationSoundServiceClass();
