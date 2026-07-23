export type TransactionType =
  | 'COMMISSION_EARNED'
  | 'SALARY_PAYOUT'
  | 'BONUS'
  | 'COD_HANDOVER'
  | 'PENALTY'
  | 'WITHDRAWAL';

export interface WalletTransaction {
  id: string;
  riderId: string;
  amount: number; // positive for income, negative for payout/deduction
  type: TransactionType;
  description: string;
  relatedDeliveryId?: string;
  timestamp: string;
  referenceId?: string;
}

export interface BonusRule {
  id: string;
  title: string;
  thresholdDeliveries: number;
  bonusAmount: number;
  isActive: boolean;
}

export type CodReconciliationStatus = 'MATCHED' | 'SHORTAGE' | 'OVERAGE' | 'PENDING';

export interface CodReconciliation {
  id: string;
  riderId: string;
  riderName: string;
  date: string;
  expectedCod: number;
  collectedCod: number;
  difference: number;
  status: CodReconciliationStatus;
  reconciledBy: string;
  notes?: string;
  timestamp: string;
}
