import {
  Shop,
  Rider,
  Delivery,
  BonusRule,
  WalletTransaction,
  CodReconciliation,
  DailyClosing,
} from '../types';

export const INITIAL_SHOPS: Shop[] = [];

export const INITIAL_RIDERS: Rider[] = [];

export const INITIAL_DELIVERIES: Delivery[] = [];

export const INITIAL_BONUS_RULES: BonusRule[] = [];

export const INITIAL_TRANSACTIONS: WalletTransaction[] = [];

export const INITIAL_COD_RECONCILIATIONS: CodReconciliation[] = [];

export const INITIAL_DAILY_CLOSING: DailyClosing = {
  id: `CLS-${new Date().toISOString().split('T')[0]}`,
  date: new Date().toISOString().split('T')[0],
  totalDeliveries: 0,
  completedDeliveries: 0,
  failedDeliveries: 0,
  returnedParcels: 0,
  totalRevenue: 0,
  totalCodExpected: 0,
  totalCodCollected: 0,
  totalCodReconciled: 0,
  codShortage: 0,
  codOverage: 0,
  totalCommissions: 0,
  totalBonuses: 0,
  isClosed: false,
  discrepancyAcknowledged: false,
};
