import { create } from 'zustand';
import { CallHistoryItem, CallHistoryStatus } from '../types/call';
import { useTrashArchiveStore } from '../../../stores/trashArchiveStore';
import { TrashArchiveService } from '../../../services/backend/TrashArchiveService';

interface CallHistoryState {
  logs: CallHistoryItem[];
  filterStatus: 'ALL' | 'MISSED' | 'COMPLETED';
  searchQuery: string;
  isHistoryOpen: boolean;

  addCallLog: (log: CallHistoryItem) => void;
  deleteCallLog: (logId: string) => void;
  archiveCallLog: (logId: string) => void;
  setFilterStatus: (filter: 'ALL' | 'MISSED' | 'COMPLETED') => void;
  setSearchQuery: (query: string) => void;
  setHistoryOpen: (open: boolean) => void;
  clearHistory: () => void;
}

const DEFAULT_MOCK_LOGS: CallHistoryItem[] = [
  {
    id: 'log-1',
    callId: 'call-101',
    caller: {
      userId: 'dsp-1',
      fullName: 'Central Control Admin',
      homageId: 'DIS-000001',
      role: 'DISPATCHER',
      phone: '+254 700 000 000',
    },
    receiver: {
      userId: 'rider-1',
      fullName: 'Kipchoge Alex',
      homageId: 'RID-000001',
      role: 'RIDER',
      phone: '+254 700 111 222',
    },
    callType: 'VOICE',
    status: 'COMPLETED',
    startedAt: new Date(Date.now() - 3600000).toISOString(),
    endedAt: new Date(Date.now() - 3420000).toISOString(),
    durationSeconds: 180,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'log-2',
    callId: 'call-102',
    caller: {
      userId: 'shop-1',
      fullName: 'Sarah Wanjiku',
      homageId: 'SHP-000001',
      role: 'SHOP',
      phone: '+254 712 345 678',
    },
    receiver: {
      userId: 'dsp-1',
      fullName: 'Central Control Admin',
      homageId: 'DIS-000001',
      role: 'DISPATCHER',
      phone: '+254 700 000 000',
    },
    callType: 'VOICE',
    status: 'MISSED',
    startedAt: null,
    endedAt: null,
    durationSeconds: 0,
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: 'log-3',
    callId: 'call-103',
    caller: {
      userId: 'rider-2',
      fullName: 'John Kiptoo',
      homageId: 'RID-000002',
      role: 'RIDER',
      phone: '+254 700 333 444',
    },
    receiver: {
      userId: 'dsp-1',
      fullName: 'Central Control Admin',
      homageId: 'DIS-000001',
      role: 'DISPATCHER',
      phone: '+254 700 000 000',
    },
    callType: 'VOICE',
    status: 'COMPLETED',
    startedAt: new Date(Date.now() - 14400000).toISOString(),
    endedAt: new Date(Date.now() - 14220000).toISOString(),
    durationSeconds: 280,
    createdAt: new Date(Date.now() - 14400000).toISOString(),
  },
];

export const useCallHistoryStore = create<CallHistoryState>((set, get) => ({
  logs: DEFAULT_MOCK_LOGS,
  filterStatus: 'ALL',
  searchQuery: '',
  isHistoryOpen: false,

  addCallLog: (log) =>
    set((state) => ({
      logs: [log, ...state.logs],
    })),

  deleteCallLog: (logId) => {
    const target = get().logs.find((l) => l.id === logId);
    if (target) {
      const index = get().logs.findIndex((l) => l.id === logId);
      useTrashArchiveStore.getState().softDeleteItem({
        itemId: target.id,
        itemType: 'call',
        title: `Call record with ${target.receiver.fullName}`,
        subtitle: `Type: ${target.callType} - Status: ${target.status}`,
        publicReference: `CAL-${target.id.slice(-4)}`,
        itemData: target,
        originalIndex: index,
        userId: target.caller.userId,
        actorName: 'User',
        onExecuteDeleteStoreAction: () => {
          set((state) => ({ logs: state.logs.filter((l) => l.id !== logId) }));
        },
      });

      TrashArchiveService.softDelete({
        userId: target.caller.userId,
        itemType: 'call',
        itemId: target.id,
        publicReference: `CAL-${target.id.slice(-4)}`,
      });
    }

    set((state) => ({
      logs: state.logs.filter((l) => l.id !== logId),
    }));
  },

  archiveCallLog: (logId) => {
    const target = get().logs.find((l) => l.id === logId);
    if (target) {
      const index = get().logs.findIndex((l) => l.id === logId);
      useTrashArchiveStore.getState().archiveItem({
        itemId: target.id,
        itemType: 'call',
        title: `Call record with ${target.receiver.fullName}`,
        subtitle: `Type: ${target.callType} - Status: ${target.status}`,
        publicReference: `CAL-${target.id.slice(-4)}`,
        itemData: target,
        originalIndex: index,
        userId: target.caller.userId,
        actorName: 'User',
        onExecuteArchiveStoreAction: () => {
          set((state) => ({ logs: state.logs.filter((l) => l.id !== logId) }));
        },
      });

      TrashArchiveService.archiveItem({
        userId: target.caller.userId,
        itemType: 'call',
        itemId: target.id,
        publicReference: `CAL-${target.id.slice(-4)}`,
      });
    }

    set((state) => ({
      logs: state.logs.filter((l) => l.id !== logId),
    }));
  },

  setFilterStatus: (filterStatus) => set({ filterStatus }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setHistoryOpen: (isHistoryOpen) => set({ isHistoryOpen }),
  clearHistory: () => set({ logs: [] }),
}));

