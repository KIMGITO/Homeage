import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuditService } from '../services/backend/AuditService';
import { TrashArchiveService } from '../services/backend/TrashArchiveService';
import { nativeService } from '../services/nativeService';

import { useLogisticsStore } from '../store/useLogisticsStore';
import { useDeliveryStore } from './deliveryStore';
import { useLocationStore } from '../features/location/stores/locationStore';
import { LocationService } from '../features/location/services/LocationService';
import { useConversationStore } from '../features/communication/stores/conversationStore';
import { ConversationService } from '../features/communication/services/ConversationService';
import { useChatStore } from '../features/communication/stores/chatStore';
import { MessagingService } from '../features/communication/services/MessagingService';
import { useNotificationStore } from '../features/communication/stores/notificationStore';
import { NotificationService } from '../features/communication/services/NotificationService';
import { useCallHistoryStore } from '../features/calling/stores/callHistoryStore';
import { useAuthStore } from './authStore';
import { useRiderEarningsStore } from './riderEarningsStore';

export type DeletableItemType =
  | 'delivery'
  | 'shop'
  | 'rider'
  | 'location'
  | 'conversation'
  | 'message'
  | 'notification'
  | 'call'
  | 'user'
  | 'transaction'
  | 'bonus_rule'
  | 'penalty_rule'
  | 'manual_adjustment'
  | 'payment_profile';

export interface TrashArchiveItem {
  id: string; // unique ID in trash/archive store e.g. "trash-delivery-DLV-1001"
  itemId: string; // underlying item ID
  itemType: DeletableItemType;
  title: string;
  subtitle?: string;
  publicReference?: string;
  itemData: any; // snapshot of complete record
  status: 'TRASH' | 'ARCHIVED';
  deletedAt?: string;
  deletedBy?: string;
  archivedAt?: string;
  archivedBy?: string;
  expiresAt?: string; // 30 days after deletedAt
  userRole?: string;
  associatedStorageFiles?: string[];
  originalIndex?: number;
}

export interface UndoAction {
  id: string;
  trashArchiveId: string;
  itemId: string;
  itemType: DeletableItemType;
  title: string;
  publicReference?: string;
  actionType: 'DELETE' | 'ARCHIVE';
  timestamp: number;
}

interface TrashArchiveState {
  trashItems: TrashArchiveItem[];
  archivedItems: TrashArchiveItem[];
  undoQueue: UndoAction[];
  isTrashSheetOpen: boolean;
  isArchiveSheetOpen: boolean;
  activeFilterType: DeletableItemType | 'ALL';

  // Navigation / Sheet Controls
  openTrashSheet: (filter?: DeletableItemType | 'ALL') => void;
  closeTrashSheet: () => void;
  openArchiveSheet: (filter?: DeletableItemType | 'ALL') => void;
  closeArchiveSheet: () => void;

  // Primary Soft Delete & Archive Actions
  softDeleteItem: (params: {
    itemId: string;
    itemType: DeletableItemType;
    title: string;
    subtitle?: string;
    publicReference?: string;
    itemData: any;
    userId?: string;
    actorName?: string;
    associatedStorageFiles?: string[];
    originalIndex?: number;
    onExecuteDeleteStoreAction?: () => void;
  }) => TrashArchiveItem;

  archiveItem: (params: {
    itemId: string;
    itemType: DeletableItemType;
    title: string;
    subtitle?: string;
    publicReference?: string;
    itemData: any;
    userId?: string;
    actorName?: string;
    originalIndex?: number;
    onExecuteArchiveStoreAction?: () => void;
  }) => TrashArchiveItem;

  restoreItem: (params: {
    trashArchiveId: string;
    userId?: string;
    actorName?: string;
    onExecuteRestoreStoreAction?: (itemData: any) => void;
  }) => void;

  permanentlyDeleteItem: (params: {
    trashArchiveId: string;
    userId?: string;
    actorName?: string;
    onExecutePurgeStoreAction?: () => void;
  }) => void;

  // Bulk Operations
  bulkRestore: (
    trashArchiveIds: string[],
    userId?: string,
    onExecuteRestoreStoreAction?: (itemsData: any[]) => void
  ) => void;

  bulkPermanentlyDelete: (
    trashArchiveIds: string[],
    userId?: string,
    onExecutePurgeStoreAction?: (itemsData: any[]) => void
  ) => void;

  bulkArchive: (
    trashArchiveIds: string[],
    userId?: string,
    onExecuteArchiveStoreAction?: (itemsData: any[]) => void
  ) => void;

  emptyTrash: (
    userRole?: string,
    userId?: string,
    onExecuteEmptyStoreAction?: (purgedItemIds: string[]) => void
  ) => void;

  // Undo Snackbar Actions
  popUndoAction: (undoId: string) => void;
  executeUndo: (
    undoId: string,
    onExecuteRestoreStoreAction?: (itemData: any) => void
  ) => void;

  // Automatic 30-Day Cleanup
  run30DayCleanup: (
    onExecutePurgeStoreAction?: (expiredItemIds: string[]) => void
  ) => number;
}

// Helper: Dispatch restored items back into their primary Zustand stores seamlessly
const dispatchRestoreToStores = (
  itemType: DeletableItemType,
  itemData: any,
  originalIndex?: number
) => {
  if (!itemData) return;

  const cleanItem = {
    ...itemData,
    isArchived: false,
    isDeleted: false,
  };
  delete cleanItem.archivedAt;
  delete cleanItem.archived_at;
  delete cleanItem.archivedBy;
  delete cleanItem.archived_by;
  delete cleanItem.deletedAt;
  delete cleanItem.deleted_at;
  delete cleanItem.deletedBy;
  delete cleanItem.deleted_by;

  try {
    switch (itemType) {
      case 'delivery': {
        const logState = useLogisticsStore.getState();
        const delId = cleanItem.id || cleanItem.referenceNo;
        if (delId) {
          const filtered = logState.deliveries.filter(
            (d) => d.id !== cleanItem.id && d.referenceNo !== cleanItem.referenceNo
          );
          const updated = [...filtered];
          if (typeof originalIndex === 'number' && originalIndex >= 0 && originalIndex <= updated.length) {
            updated.splice(originalIndex, 0, cleanItem);
          } else {
            updated.unshift(cleanItem);
          }
          useLogisticsStore.setState({ deliveries: updated });
        }

        const delState = useDeliveryStore.getState();
        if (delId) {
          const filtered = delState.deliveries.filter(
            (d) => d.id !== cleanItem.id && d.referenceNo !== cleanItem.referenceNo
          );
          const updated = [...filtered];
          if (typeof originalIndex === 'number' && originalIndex >= 0 && originalIndex <= updated.length) {
            updated.splice(originalIndex, 0, cleanItem);
          } else {
            updated.unshift(cleanItem);
          }
          useDeliveryStore.setState({ deliveries: updated });
        }
        break;
      }

      case 'shop': {
        const logState = useLogisticsStore.getState();
        if (cleanItem.id) {
          const filtered = logState.shops.filter((s) => s.id !== cleanItem.id);
          const updated = [...filtered];
          if (typeof originalIndex === 'number' && originalIndex >= 0 && originalIndex <= updated.length) {
            updated.splice(originalIndex, 0, cleanItem);
          } else {
            updated.unshift(cleanItem);
          }
          useLogisticsStore.setState({ shops: updated });
        }
        break;
      }

      case 'rider': {
        const logState = useLogisticsStore.getState();
        if (cleanItem.id) {
          const filtered = logState.riders.filter((r) => r.id !== cleanItem.id);
          const updated = [...filtered];
          if (typeof originalIndex === 'number' && originalIndex >= 0 && originalIndex <= updated.length) {
            updated.splice(originalIndex, 0, cleanItem);
          } else {
            updated.unshift(cleanItem);
          }
          useLogisticsStore.setState({ riders: updated });
        }
        break;
      }

      case 'location': {
        LocationService.restoreLocation(cleanItem);
        useLocationStore.getState().loadLocations();
        break;
      }

      case 'conversation': {
        ConversationService.restoreConversation(cleanItem);
        const convState = useConversationStore.getState();
        if (cleanItem.id) {
          const filtered = convState.conversations.filter((c) => c.id !== cleanItem.id);
          const updated = [...filtered];
          if (typeof originalIndex === 'number' && originalIndex >= 0 && originalIndex <= updated.length) {
            updated.splice(originalIndex, 0, cleanItem);
          } else {
            updated.unshift(cleanItem);
          }
          useConversationStore.setState({ conversations: updated });
        }
        break;
      }

      case 'message': {
        if (cleanItem.conversationId) {
          MessagingService.restoreMessage(cleanItem.conversationId, cleanItem);
          useChatStore.getState().restoreMessage(cleanItem.conversationId, cleanItem);
        }
        break;
      }

      case 'notification': {
        NotificationService.restoreNotification(cleanItem);
        useNotificationStore.getState().loadNotifications(cleanItem.receiverId || 'USR-CURRENT');
        break;
      }

      case 'call': {
        const callState = useCallHistoryStore.getState();
        if (cleanItem.id) {
          const filtered = callState.logs.filter((l) => l.id !== cleanItem.id);
          const updated = [...filtered];
          if (typeof originalIndex === 'number' && originalIndex >= 0 && originalIndex <= updated.length) {
            updated.splice(originalIndex, 0, cleanItem);
          } else {
            updated.unshift(cleanItem);
          }
          useCallHistoryStore.setState({ logs: updated });
        }
        break;
      }

      case 'user': {
        const authState = useAuthStore.getState();
        if (cleanItem.id) {
          const filtered = authState.users.filter(
            (u) => u.id !== cleanItem.id && (u as any).userId !== cleanItem.id
          );
          const updated = [...filtered];
          if (typeof originalIndex === 'number' && originalIndex >= 0 && originalIndex <= updated.length) {
            updated.splice(originalIndex, 0, cleanItem);
          } else {
            updated.unshift(cleanItem);
          }
          useAuthStore.setState({ users: updated });
        }
        break;
      }

      case 'transaction': {
        const logState = useLogisticsStore.getState();
        if (cleanItem.id) {
          const filtered = logState.walletTransactions.filter((t) => t.id !== cleanItem.id);
          const updated = [...filtered];
          if (typeof originalIndex === 'number' && originalIndex >= 0 && originalIndex <= updated.length) {
            updated.splice(originalIndex, 0, cleanItem);
          } else {
            updated.unshift(cleanItem);
          }
          useLogisticsStore.setState({ walletTransactions: updated });
        }
        break;
      }

      case 'bonus_rule':
      case 'penalty_rule':
      case 'manual_adjustment':
      case 'payment_profile': {
        useRiderEarningsStore.getState().restoreDeletedItem(itemType, cleanItem);
        break;
      }
    }
  } catch (err) {
    console.error(`[dispatchRestoreToStores] Error restoring ${itemType}:`, err);
  }
};

// 30 Days in Milliseconds = 30 * 24 * 60 * 60 * 1000
export const RETENTION_PERIOD_MS = 30 * 24 * 60 * 60 * 1000;

export const useTrashArchiveStore = create<TrashArchiveState>()(
  persist(
    (set, get) => ({
      trashItems: [],
      archivedItems: [],
      undoQueue: [],
      isTrashSheetOpen: false,
      isArchiveSheetOpen: false,
      activeFilterType: 'ALL',

      openTrashSheet: (filter = 'ALL') =>
        set({ isTrashSheetOpen: true, activeFilterType: filter }),
      closeTrashSheet: () => set({ isTrashSheetOpen: false }),

      openArchiveSheet: (filter = 'ALL') =>
        set({ isArchiveSheetOpen: true, activeFilterType: filter }),
      closeArchiveSheet: () => set({ isArchiveSheetOpen: false }),

      softDeleteItem: ({
        itemId,
        itemType,
        title,
        subtitle,
        publicReference,
        itemData,
        userId = 'USR-CURRENT',
        actorName = 'Current User',
        associatedStorageFiles = [],
        originalIndex,
        onExecuteDeleteStoreAction,
      }) => {
        const now = new Date();
        const expiresAt = new Date(now.getTime() + RETENTION_PERIOD_MS).toISOString();
        const trashArchiveId = `trash-${itemType}-${itemId}-${Date.now()}`;

        const enrichedData = {
          ...itemData,
          deleted_at: now.toISOString(),
          deleted_by: userId,
          deletedAt: now.toISOString(),
          deletedBy: userId,
        };

        const newItem: TrashArchiveItem = {
          id: trashArchiveId,
          itemId,
          itemType,
          title,
          subtitle,
          publicReference,
          itemData: enrichedData,
          status: 'TRASH',
          deletedAt: now.toISOString(),
          deletedBy: userId,
          expiresAt,
          associatedStorageFiles,
          originalIndex,
        };

        // Trigger vibration feedback
        nativeService.hapticImpact('heavy');

        // Add to undo queue
        const undoId = `undo-${Date.now()}-${Math.random()}`;
        const undoAction: UndoAction = {
          id: undoId,
          trashArchiveId,
          itemId,
          itemType,
          title,
          publicReference,
          actionType: 'DELETE',
          timestamp: Date.now(),
        };

        set((state) => ({
          trashItems: [newItem, ...state.trashItems.filter((i) => i.itemId !== itemId)],
          undoQueue: [undoAction, ...state.undoQueue],
        }));

        // Execute store action to remove from active UI list
        if (onExecuteDeleteStoreAction) {
          onExecuteDeleteStoreAction();
        }

        // Log audit trail
        AuditService.logActivity(
          userId,
          'Item Deleted',
          itemType,
          publicReference || itemId,
          {
            title,
            deletedAt: now.toISOString(),
            actorName,
            expiresAt,
          }
        );

        return newItem;
      },

      archiveItem: ({
        itemId,
        itemType,
        title,
        subtitle,
        publicReference,
        itemData,
        userId = 'USR-CURRENT',
        actorName = 'Current User',
        originalIndex,
        onExecuteArchiveStoreAction,
      }) => {
        const now = new Date();
        const trashArchiveId = `archive-${itemType}-${itemId}-${Date.now()}`;

        const enrichedData = {
          ...itemData,
          archived_at: now.toISOString(),
          archived_by: userId,
          archivedAt: now.toISOString(),
          archivedBy: userId,
        };

        const newItem: TrashArchiveItem = {
          id: trashArchiveId,
          itemId,
          itemType,
          title,
          subtitle,
          publicReference,
          itemData: enrichedData,
          status: 'ARCHIVED',
          archivedAt: now.toISOString(),
          archivedBy: userId,
          originalIndex,
        };

        nativeService.hapticImpact('medium');

        const undoId = `undo-${Date.now()}-${Math.random()}`;
        const undoAction: UndoAction = {
          id: undoId,
          trashArchiveId,
          itemId,
          itemType,
          title,
          publicReference,
          actionType: 'ARCHIVE',
          timestamp: Date.now(),
        };

        set((state) => ({
          archivedItems: [
            newItem,
            ...state.archivedItems.filter((i) => i.itemId !== itemId),
          ],
          undoQueue: [undoAction, ...state.undoQueue],
        }));

        if (onExecuteArchiveStoreAction) {
          onExecuteArchiveStoreAction();
        }

        AuditService.logActivity(
          userId,
          'Item Archived',
          itemType,
          publicReference || itemId,
          {
            title,
            archivedAt: now.toISOString(),
            actorName,
          }
        );

        return newItem;
      },

      restoreItem: ({
        trashArchiveId,
        userId = 'USR-CURRENT',
        actorName = 'Current User',
        onExecuteRestoreStoreAction,
      }) => {
        const state = get();
        const targetTrash = state.trashItems.find((i) => i.id === trashArchiveId);
        const targetArchived = state.archivedItems.find((i) => i.id === trashArchiveId);
        const target = targetTrash || targetArchived;

        if (!target) return;

        // Clean soft delete / archive flags
        const restoredData = { ...target.itemData };
        delete restoredData.deleted_at;
        delete restoredData.deleted_by;
        delete restoredData.deletedAt;
        delete restoredData.deletedBy;
        delete restoredData.archived_at;
        delete restoredData.archived_by;
        delete restoredData.archivedAt;
        delete restoredData.archivedBy;

        set((s) => ({
          trashItems: s.trashItems.filter((i) => i.id !== trashArchiveId),
          archivedItems: s.archivedItems.filter((i) => i.id !== trashArchiveId),
          undoQueue: s.undoQueue.filter((u) => u.trashArchiveId !== trashArchiveId),
        }));

        if (onExecuteRestoreStoreAction) {
          onExecuteRestoreStoreAction(restoredData);
        }

        // Dispatch restore directly into relevant Zustand stores & services
        dispatchRestoreToStores(target.itemType, restoredData, target.originalIndex);

        nativeService.hapticNotification('success');

        TrashArchiveService.restoreItem({
          userId,
          itemType: target.itemType,
          itemId: target.itemId,
          publicReference: target.publicReference,
        });

        AuditService.logActivity(
          userId,
          'Item Restored',
          target.itemType,
          target.publicReference || target.itemId,
          {
            title: target.title,
            actorName,
            restoredFrom: targetTrash ? 'TRASH' : 'ARCHIVE',
          }
        );
      },

      permanentlyDeleteItem: ({
        trashArchiveId,
        userId = 'USR-CURRENT',
        actorName = 'Current User',
        onExecutePurgeStoreAction,
      }) => {
        const state = get();
        const target =
          state.trashItems.find((i) => i.id === trashArchiveId) ||
          state.archivedItems.find((i) => i.id === trashArchiveId);

        if (!target) return;

        set((s) => ({
          trashItems: s.trashItems.filter((i) => i.id !== trashArchiveId),
          archivedItems: s.archivedItems.filter((i) => i.id !== trashArchiveId),
          undoQueue: s.undoQueue.filter((u) => u.trashArchiveId !== trashArchiveId),
        }));

        if (onExecutePurgeStoreAction) {
          onExecutePurgeStoreAction();
        }

        TrashArchiveService.permanentDelete({
          userId,
          itemType: target.itemType,
          itemId: target.itemId,
          publicReference: target.publicReference,
          associatedStorageFiles: target.associatedStorageFiles,
        });

        AuditService.logActivity(
          userId,
          'Item Permanently Deleted',
          target.itemType,
          target.publicReference || target.itemId,
          {
            title: target.title,
            actorName,
            purgedStorageFiles: target.associatedStorageFiles || [],
          }
        );
      },

      bulkRestore: (trashArchiveIds, userId = 'USR-CURRENT', onExecuteRestoreStoreAction) => {
        const state = get();
        const targets = [
          ...state.trashItems.filter((i) => trashArchiveIds.includes(i.id)),
          ...state.archivedItems.filter((i) => trashArchiveIds.includes(i.id)),
        ];

        if (targets.length === 0) return;

        const restoredItems = targets.map((t) => {
          const data = { ...t.itemData };
          delete data.deleted_at;
          delete data.deleted_by;
          delete data.deletedAt;
          delete data.deletedBy;
          delete data.archived_at;
          delete data.archived_by;
          delete data.archivedAt;
          delete data.archivedBy;

          dispatchRestoreToStores(t.itemType, data, t.originalIndex);
          return data;
        });

        set((s) => ({
          trashItems: s.trashItems.filter((i) => !trashArchiveIds.includes(i.id)),
          archivedItems: s.archivedItems.filter((i) => !trashArchiveIds.includes(i.id)),
          undoQueue: s.undoQueue.filter((u) => !trashArchiveIds.includes(u.trashArchiveId)),
        }));

        if (onExecuteRestoreStoreAction) {
          onExecuteRestoreStoreAction(restoredItems);
        }

        AuditService.logActivity(
          userId,
          'Bulk Restore',
          'multiple',
          `count-${targets.length}`,
          { count: targets.length }
        );
      },

      bulkPermanentlyDelete: (trashArchiveIds, userId = 'USR-CURRENT', onExecutePurgeStoreAction) => {
        const state = get();
        const targets = [
          ...state.trashItems.filter((i) => trashArchiveIds.includes(i.id)),
          ...state.archivedItems.filter((i) => trashArchiveIds.includes(i.id)),
        ];

        if (targets.length === 0) return;

        set((s) => ({
          trashItems: s.trashItems.filter((i) => !trashArchiveIds.includes(i.id)),
          archivedItems: s.archivedItems.filter((i) => !trashArchiveIds.includes(i.id)),
          undoQueue: s.undoQueue.filter((u) => !trashArchiveIds.includes(u.trashArchiveId)),
        }));

        if (onExecutePurgeStoreAction) {
          onExecutePurgeStoreAction(targets);
        }

        AuditService.logActivity(
          userId,
          'Bulk Permanently Delete',
          'multiple',
          `count-${targets.length}`,
          { count: targets.length }
        );
      },

      bulkArchive: (trashArchiveIds, userId = 'USR-CURRENT', onExecuteArchiveStoreAction) => {
        const state = get();
        const now = new Date().toISOString();
        const targetsToArchive = state.trashItems.filter((i) =>
          trashArchiveIds.includes(i.id)
        );

        if (targetsToArchive.length === 0) return;

        const newlyArchived: TrashArchiveItem[] = targetsToArchive.map((item) => ({
          ...item,
          status: 'ARCHIVED',
          archivedAt: now,
          archivedBy: userId,
          deletedAt: undefined,
          deletedBy: undefined,
          expiresAt: undefined,
        }));

        set((s) => ({
          trashItems: s.trashItems.filter((i) => !trashArchiveIds.includes(i.id)),
          archivedItems: [...newlyArchived, ...s.archivedItems],
        }));

        if (onExecuteArchiveStoreAction) {
          onExecuteArchiveStoreAction(newlyArchived.map((a) => a.itemData));
        }

        AuditService.logActivity(
          userId,
          'Bulk Archive',
          'multiple',
          `count-${targetsToArchive.length}`,
          { count: targetsToArchive.length }
        );
      },

      emptyTrash: (userRole, userId = 'USR-CURRENT', onExecuteEmptyStoreAction) => {
        const state = get();
        const purgedIds = state.trashItems.map((i) => i.id);
        const purgedItemIds = state.trashItems.map((i) => i.itemId);

        set({ trashItems: [] });

        if (onExecuteEmptyStoreAction) {
          onExecuteEmptyStoreAction(purgedItemIds);
        }

        AuditService.logActivity(userId, 'Empty Trash', 'all', 'trash', {
          count: purgedIds.length,
        });
      },

      popUndoAction: (undoId) => {
        set((state) => ({
          undoQueue: state.undoQueue.filter((u) => u.id !== undoId),
        }));
      },

      executeUndo: (undoId, onExecuteRestoreStoreAction) => {
        const state = get();
        const action = state.undoQueue.find((u) => u.id === undoId);
        if (!action) return;

        get().restoreItem({
          trashArchiveId: action.trashArchiveId,
          userId: 'USR-CURRENT',
          actorName: 'User Undo Action',
          onExecuteRestoreStoreAction,
        });

        get().popUndoAction(undoId);
      },

      run30DayCleanup: (onExecutePurgeStoreAction) => {
        const state = get();
        const now = Date.now();
        const expired = state.trashItems.filter((item) => {
          if (!item.deletedAt) return false;
          const deletedTime = new Date(item.deletedAt).getTime();
          return now - deletedTime >= RETENTION_PERIOD_MS;
        });

        if (expired.length === 0) return 0;

        const expiredIds = expired.map((e) => e.id);
        const expiredItemIds = expired.map((e) => e.itemId);

        set((s) => ({
          trashItems: s.trashItems.filter((i) => !expiredIds.includes(i.id)),
        }));

        if (onExecutePurgeStoreAction) {
          onExecutePurgeStoreAction(expiredItemIds);
        }

        AuditService.logActivity(
          'SYSTEM-CRON',
          'Automatic Cleanup',
          'system',
          'trash-expiration',
          {
            expiredCount: expired.length,
            purgedItems: expired.map((e) => ({
              type: e.itemType,
              ref: e.publicReference || e.itemId,
            })),
          }
        );

        return expired.length;
      },
    }),
    {
      name: 'homage-trash-archive-storage',
      partialize: (state) => ({
        trashItems: state.trashItems,
        archivedItems: state.archivedItems,
      }),
    }
  )
);

