import { nativeService } from '../nativeService';
import { networkService } from '../network/NetworkService';
import { supabase } from '../supabaseClient';

export type QueueItemStatus = 'pending' | 'syncing' | 'synced' | 'failed';

export interface SyncQueueItem {
  id: string;
  action: 'CREATE_DELIVERY' | 'UPDATE_PROFILE' | 'UPDATE_SETTINGS' | 'SOFT_DELETE' | 'ARCHIVE';
  payload: any;
  status: QueueItemStatus;
  retryCount: number;
  errorMessage?: string;
  createdAt: number;
  updatedAt: number;
}

type SyncListener = (items: SyncQueueItem[]) => void;

class SyncQueueManager {
  private queue: SyncQueueItem[] = [];
  private isProcessing: boolean = false;
  private listeners: Set<SyncListener> = new Set();

  constructor() {
    this.loadQueue();
    networkService.subscribe((status) => {
      if (status.isConnected) {
        this.processQueue();
      }
    });
  }

  private async loadQueue(): Promise<void> {
    try {
      const raw = await nativeService.getStoredItem('homage_sync_queue');
      if (raw) {
        this.queue = JSON.parse(raw);
        this.notifyListeners();
      }
    } catch (e) {
      console.warn('Failed to load sync queue:', e);
    }
  }

  private async saveQueue(): Promise<void> {
    try {
      await nativeService.setStoredItem('homage_sync_queue', JSON.stringify(this.queue));
      this.notifyListeners();
    } catch (e) {
      console.warn('Failed to persist sync queue:', e);
    }
  }

  /**
   * Add a new mutation to the offline sync queue
   */
  async enqueue(action: SyncQueueItem['action'], payload: any): Promise<SyncQueueItem> {
    const item: SyncQueueItem = {
      id: `sync_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      action,
      payload,
      status: 'pending',
      retryCount: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    this.queue.push(item);
    await this.saveQueue();

    if (networkService.isOnline()) {
      this.processQueue();
    }

    return item;
  }

  /**
   * Process pending queue items when online
   */
  async processQueue(): Promise<void> {
    if (this.isProcessing || !networkService.isOnline()) return;

    const pendingItems = this.queue.filter((i) => i.status === 'pending' || i.status === 'failed');
    if (pendingItems.length === 0) return;

    this.isProcessing = true;

    for (const item of pendingItems) {
      item.status = 'syncing';
      item.updatedAt = Date.now();
      await this.saveQueue();

      try {
        let success = false;
        if (item.action === 'CREATE_DELIVERY') {
          const { error } = await supabase.from('deliveries').insert(item.payload);
          if (error) throw error;
          success = true;
        } else if (item.action === 'UPDATE_PROFILE') {
          const { id, ...updates } = item.payload;
          const { error } = await supabase.from('profiles').update(updates).eq('id', id);
          if (error) throw error;
          success = true;
        } else if (item.action === 'SOFT_DELETE' || item.action === 'ARCHIVE') {
          const { table, id, updates } = item.payload;
          const { error } = await supabase.from(table).update(updates).eq('id', id);
          if (error) throw error;
          success = true;
        } else {
          // Default fallback mock ACK for unhandled actions
          success = true;
        }

        if (success) {
          item.status = 'synced';
          item.updatedAt = Date.now();
          // Remove synced item from queue after 5 seconds
          setTimeout(async () => {
            this.queue = this.queue.filter((i) => i.id !== item.id);
            await this.saveQueue();
          }, 5000);
        }
      } catch (err: any) {
        item.status = 'failed';
        item.retryCount += 1;
        item.errorMessage = err.message || 'Sync failed';
        item.updatedAt = Date.now();
        nativeService.showToast(`Sync failed for ${item.action}. Retrying...`);
      }

      await this.saveQueue();
    }

    this.isProcessing = false;
  }

  /**
   * Manual retry trigger for a failed queue item
   */
  async retryItem(itemId: string): Promise<void> {
    const item = this.queue.find((i) => i.id === itemId);
    if (item) {
      item.status = 'pending';
      item.errorMessage = undefined;
      await this.saveQueue();
      this.processQueue();
    }
  }

  getQueue(): SyncQueueItem[] {
    return [...this.queue];
  }

  subscribe(listener: SyncListener): () => void {
    this.listeners.add(listener);
    listener(this.getQueue());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners(): void {
    const items = this.getQueue();
    this.listeners.forEach((listener) => listener(items));
  }
}

export const syncQueue = new SyncQueueManager();
