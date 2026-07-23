import { nativeService } from '../nativeService';

export interface CacheEntry<T> {
  key: string;
  data: T;
  timestamp: number;
}

export class OfflineCacheService {
  /**
   * Save standalone data to offline persistent cache
   */
  static async setCache<T>(key: string, data: T): Promise<void> {
    try {
      const entry: CacheEntry<T> = {
        key,
        data,
        timestamp: Date.now(),
      };
      await nativeService.setStoredItem(`offline_cache_${key}`, JSON.stringify(entry));
    } catch (e) {
      console.warn(`Failed to save cache for key ${key}:`, e);
    }
  }

  /**
   * Retrieve cached data if offline or network unavailable
   */
  static async getCache<T>(key: string): Promise<T | null> {
    try {
      const raw = await nativeService.getStoredItem(`offline_cache_${key}`);
      if (!raw) return null;
      const entry: CacheEntry<T> = JSON.parse(raw);
      return entry.data;
    } catch (e) {
      console.warn(`Failed to read cache for key ${key}:`, e);
      return null;
    }
  }

  /**
   * Queue pending offline mutation requests
   */
  static async queueOfflineMutation(action: string, payload: any): Promise<void> {
    try {
      const existingRaw = await nativeService.getStoredItem('offline_mutation_queue');
      const queue = existingRaw ? JSON.parse(existingRaw) : [];
      queue.push({
        id: `mut_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        action,
        payload,
        timestamp: Date.now(),
      });
      await nativeService.setStoredItem('offline_mutation_queue', JSON.stringify(queue));
    } catch (e) {
      console.warn('Failed to queue offline mutation:', e);
    }
  }

  /**
   * Get all pending offline mutations
   */
  static async getPendingMutations(): Promise<any[]> {
    try {
      const existingRaw = await nativeService.getStoredItem('offline_mutation_queue');
      return existingRaw ? JSON.parse(existingRaw) : [];
    } catch {
      return [];
    }
  }

  /**
   * Clear processed offline mutations
   */
  static async clearPendingMutations(): Promise<void> {
    await nativeService.removeStoredItem('offline_mutation_queue');
  }
}
