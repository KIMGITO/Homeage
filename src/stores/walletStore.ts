import { create } from 'zustand';
import {
  WalletTransaction,
  BonusRule,
  CodReconciliation,
  CodReconciliationStatus,
} from '../features/wallet/types/wallet';
import {
  INITIAL_TRANSACTIONS,
  INITIAL_BONUS_RULES,
  INITIAL_RECONCILIATIONS,
} from '../services/mockData';
import { OfflineCacheService } from '../services/offline/offlineCache';

interface WalletState {
  transactions: WalletTransaction[];
  bonusRules: BonusRule[];
  reconciliations: CodReconciliation[];

  initializeOfflineCache: () => Promise<void>;

  addTransaction: (
    riderId: string,
    amount: number,
    type: WalletTransaction['type'],
    description: string,
    relatedDeliveryId?: string
  ) => void;
  addBonusRule: (title: string, thresholdDeliveries: number, bonusAmount: number) => void;
  toggleBonusRule: (id: string) => void;
  reconcileCod: (
    riderId: string,
    riderName: string,
    expectedCod: number,
    collectedCod: number,
    reconciledBy: string,
    notes?: string
  ) => CodReconciliation;
}

export const useWalletStore = create<WalletState>((set, get) => ({
  transactions: INITIAL_TRANSACTIONS,
  bonusRules: INITIAL_BONUS_RULES,
  reconciliations: INITIAL_RECONCILIATIONS,

  initializeOfflineCache: async () => {
    const cachedTxns = await OfflineCacheService.getCache<WalletTransaction[]>('wallet_transactions');
    const cachedRules = await OfflineCacheService.getCache<BonusRule[]>('bonus_rules');
    const cachedRecs = await OfflineCacheService.getCache<CodReconciliation[]>('cod_reconciliations');

    if (cachedTxns) set({ transactions: cachedTxns });
    if (cachedRules) set({ bonusRules: cachedRules });
    if (cachedRecs) set({ reconciliations: cachedRecs });
  },

  addTransaction: (riderId, amount, type, description, relatedDeliveryId) => {
    const newTxn: WalletTransaction = {
      id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      riderId,
      amount,
      type,
      description,
      relatedDeliveryId,
      timestamp: new Date().toISOString(),
    };
    set((state) => {
      const updated = [newTxn, ...state.transactions];
      OfflineCacheService.setCache('wallet_transactions', updated);
      return { transactions: updated };
    });
  },

  addBonusRule: (title, thresholdDeliveries, bonusAmount) => {
    const newRule: BonusRule = {
      id: `bonus-${Date.now()}`,
      title,
      thresholdDeliveries,
      bonusAmount,
      isActive: true,
    };
    set((state) => {
      const updated = [...state.bonusRules, newRule];
      OfflineCacheService.setCache('bonus_rules', updated);
      return { bonusRules: updated };
    });
  },

  toggleBonusRule: (id) => {
    set((state) => {
      const updated = state.bonusRules.map((r) =>
        r.id === id ? { ...r, isActive: !r.isActive } : r
      );
      OfflineCacheService.setCache('bonus_rules', updated);
      return { bonusRules: updated };
    });
  },

  reconcileCod: (riderId, riderName, expectedCod, collectedCod, reconciledBy, notes) => {
    const diff = collectedCod - expectedCod;
    let status: CodReconciliationStatus = 'MATCHED';
    if (diff < 0) status = 'SHORTAGE';
    else if (diff > 0) status = 'OVERAGE';

    const newRec: CodReconciliation = {
      id: `REC-${Math.floor(100 + Math.random() * 900)}`,
      riderId,
      riderName,
      date: new Date().toISOString().split('T')[0],
      expectedCod,
      collectedCod,
      difference: diff,
      status,
      reconciledBy,
      notes,
      timestamp: new Date().toISOString(),
    };

    set((state) => {
      const updated = [newRec, ...state.reconciliations];
      OfflineCacheService.setCache('cod_reconciliations', updated);
      return { reconciliations: updated };
    });
    return newRec;
  },
}));
