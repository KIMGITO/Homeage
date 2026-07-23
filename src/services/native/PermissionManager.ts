import { Camera } from '@capacitor/camera';
import { PushNotifications } from '@capacitor/push-notifications';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Geolocation } from '@capacitor/geolocation';
import { Device } from '@capacitor/device';

export type PermissionType = 
  | 'camera' 
  | 'push-notifications' 
  | 'local-notifications' 
  | 'geolocation' 
  | 'microphone';

export interface PermissionStatusResult {
  granted: boolean;
  message?: string;
}

class PermissionManager {
  private permissionExplanations: Record<PermissionType, string> = {
    'camera': 'Homage Logistics requires camera access to allow riders and shops to capture proof of parcel pickup and delivery photos.',
    'push-notifications': 'Enable notifications to receive instant updates on delivery requests, rider assignments, and incoming calls.',
    'local-notifications': 'Enable local notifications for background delivery alerts and reminders.',
    'geolocation': 'Location permission allows riders to share real-time location updates during active deliveries.',
    'microphone': 'Microphone access is required to support in-app WebRTC voice calls between dispatchers, shops, and riders.',
  };

  /**
   * Explains why access is needed and requests the native permission
   */
  async requestPermission(type: PermissionType): Promise<PermissionStatusResult> {
    try {
      const info = await Device.getInfo();
      const isNative = info.platform === 'android' || info.platform === 'ios';

      if (!isNative) {
        // Web fallbacks
        if (type === 'camera' || type === 'microphone') {
          const mediaType = type === 'camera' ? { video: true } : { audio: true };
          await navigator.mediaDevices.getUserMedia(mediaType);
          return { granted: true };
        }
        if (type === 'push-notifications' || type === 'local-notifications') {
          if ('Notification' in window) {
            const res = await Notification.requestPermission();
            return { granted: res === 'granted' };
          }
        }
        if (type === 'geolocation') {
          return new Promise((resolve) => {
            navigator.geolocation.getCurrentPosition(
              () => resolve({ granted: true }),
              (err) => resolve({ granted: false, message: err.message })
            );
          });
        }
        return { granted: true };
      }

      // Native Capacitor Permissions
      switch (type) {
        case 'camera': {
          const status = await Camera.requestPermissions();
          return { granted: status.camera === 'granted' || status.photos === 'granted' };
        }
        case 'push-notifications': {
          const status = await PushNotifications.requestPermissions();
          return { granted: status.receive === 'granted' };
        }
        case 'local-notifications': {
          const status = await LocalNotifications.requestPermissions();
          return { granted: status.display === 'granted' };
        }
        case 'geolocation': {
          const status = await Geolocation.requestPermissions();
          return { granted: status.location === 'granted' };
        }
        case 'microphone': {
          if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            await navigator.mediaDevices.getUserMedia({ audio: true });
            return { granted: true };
          }
          return { granted: false, message: 'Microphone unsupported' };
        }
        default:
          return { granted: true };
      }
    } catch (error: any) {
      console.warn(`Permission request for ${type} was denied or failed:`, error);
      return { granted: false, message: error.message || 'Permission denied' };
    }
  }

  /**
   * Retrieve explanation text for permission dialogs
   */
  getExplanation(type: PermissionType): string {
    return this.permissionExplanations[type] || 'Access is required for feature functionality.';
  }
}

export const permissionManager = new PermissionManager();
