import { Network, ConnectionStatus } from '@capacitor/network';
import { Device } from '@capacitor/device';

export type NetworkConnectionState = 'online' | 'offline' | 'connecting' | 'poor';

export interface NetworkStateInfo {
  isConnected: boolean;
  connectionType: string;
  state: NetworkConnectionState;
}

type NetworkListener = (info: NetworkStateInfo) => void;

class NetworkService {
  private currentState: NetworkConnectionState = 'online';
  private isConnected: boolean = true;
  private connectionType: string = 'unknown';
  private listeners: Set<NetworkListener> = new Set();
  private initialized: boolean = false;

  async initialize(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;

    try {
      const info = await Device.getInfo();
      const isNative = info.platform === 'android' || info.platform === 'ios';

      if (isNative) {
        const status = await Network.getStatus();
        this.updateStatus(status);

        Network.addListener('networkStatusChange', (status: ConnectionStatus) => {
          this.updateStatus(status);
        });
      } else {
        this.isConnected = navigator.onLine;
        this.currentState = this.isConnected ? 'online' : 'offline';

        window.addEventListener('online', () => {
          this.isConnected = true;
          this.currentState = 'connecting';
          this.notifyListeners();
          
          setTimeout(() => {
            this.currentState = 'online';
            this.notifyListeners();
          }, 1200);
        });

        window.addEventListener('offline', () => {
          this.isConnected = false;
          this.currentState = 'offline';
          this.notifyListeners();
        });
      }
    } catch {
      this.isConnected = navigator.onLine;
      this.currentState = this.isConnected ? 'online' : 'offline';
    }

    this.notifyListeners();
  }

  private updateStatus(status: ConnectionStatus): void {
    this.isConnected = status.connected;
    this.connectionType = status.connectionType;
    
    if (!status.connected || status.connectionType === 'none') {
      this.currentState = 'offline';
    } else if (status.connectionType === 'cellular') {
      this.currentState = 'poor';
    } else {
      this.currentState = 'online';
    }

    this.notifyListeners();
  }

  getStatus(): NetworkStateInfo {
    return {
      isConnected: this.isConnected,
      connectionType: this.connectionType,
      state: this.currentState,
    };
  }

  isOnline(): boolean {
    return this.isConnected;
  }

  subscribe(listener: NetworkListener): () => void {
    this.listeners.add(listener);
    listener(this.getStatus());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners(): void {
    const info = this.getStatus();
    this.listeners.forEach((listener) => listener(info));
  }
}

export const networkService = new NetworkService();
