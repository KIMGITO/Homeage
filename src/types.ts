export type Role = 'SHOP' | 'DISPATCHER' | 'RIDER';

export type DeliveryType = 'WITHIN_CBD' | 'OUTSIDE_CBD';

export type PaymentType = 'PAID' | 'COD';

export type DeliveryStatus =
  | 'NEW_REQUEST'
  | 'READY_FOR_DISPATCH'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'DELIVERED'
  | 'FAILED'
  | 'RETURNED';

export type FailureReason =
  | 'CUSTOMER_NOT_AVAILABLE'
  | 'WRONG_ADDRESS'
  | 'REFUSED';

export interface Shop {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  cbdZone: string;
  totalDeliveriesCount: number;
  activeRequestsCount: number;
}

export type RiderStatus = 'ACTIVE' | 'SUSPENDED';
export type RiderAvailability = 'AVAILABLE' | 'BUSY' | 'OFFLINE';
export type PaymentModel = 'SALARY' | 'COMMISSION';

export interface Rider {
  id: string;
  name: string;
  phone: string;
  status: RiderStatus;
  availability: RiderAvailability;
  paymentModel: PaymentModel;
  monthlySalary?: number;
  dailySalaryReserve?: number;
  commissionRate?: number; // e.g. 15, 18, 20, 25, 30 (%)
  walletBalance: number;
  pendingCodCash: number; // Cash held in pouch awaiting dispatch handover
  totalDeliveries: number;
  completedToday: number;
  failedToday: number;
  revenueGeneratedToday: number;
  commissionEarnedToday: number;
  bonusesEarnedToday: number;
  joinedDate: string;
}

export interface DeliveryHistoryItem {
  timestamp: string;
  status: DeliveryStatus;
  actor: string;
  notes?: string;
}

export interface Delivery {
  id: string;
  referenceNo?: string;
  shopId: string;
  shopName: string;
  shopPhone: string;
  customerName: string;
  customerPhone: string;
  destination: string;
  deliveryType: DeliveryType;
  deliveryCharge: number;
  paymentType: PaymentType;
  codAmount: number;
  hasReturnParcel: boolean;
  returnParcelNotes?: string;
  returnParcelReferenceNo?: string;
  notes?: string;
  assignedRiderId?: string;
  assignedRiderName?: string;
  status: DeliveryStatus;
  failureReason?: FailureReason;
  failureNotes?: string;
  codCollectedAmount?: number;
  codReconciled: boolean;
  createdAt: string;
  updatedAt: string;
  deliveredAt?: string;
  history: DeliveryHistoryItem[];
}

export type BonusTrigger =
  | 'DELIVERIES_THRESHOLD'
  | 'PERFECT_ATTENDANCE'
  | 'HOLIDAY_WORK'
  | 'RAINY_DAY';

export interface BonusRule {
  id: string;
  title: string;
  description: string;
  triggerCondition: BonusTrigger;
  threshold?: number; // e.g., 10 deliveries
  bonusAmount: number; // e.g., 500 KES
  isEnabled: boolean;
}

export type TransactionType =
  | 'SALARY'
  | 'COMMISSION'
  | 'BONUS'
  | 'WITHDRAWAL'
  | 'MANUAL_ADJUSTMENT'
  | 'PENALTY';

export interface WalletTransaction {
  id: string;
  referenceNo?: string;
  riderId: string;
  riderName?: string;
  date: string;
  type: TransactionType;
  description: string;
  amount: number; // positive = credit, negative = debit
  runningBalance: number;
}

export type CodReconciliationStatus =
  | 'PENDING'
  | 'RECONCILED'
  | 'SHORTAGE'
  | 'OVERAGE';

export interface CodReconciliation {
  id: string;
  referenceNo?: string;
  deliveryId: string;
  riderId: string;
  riderName: string;
  customerName: string;
  shopName: string;
  expectedAmount: number;
  collectedAmount: number;
  returnedAmount: number;
  difference: number; // collectedAmount - expectedAmount
  status: CodReconciliationStatus;
  notes?: string;
  updatedAt: string;
  reconciledBy?: string;
}

export interface DailyClosing {
  id: string;
  referenceNo?: string;
  date: string;
  totalDeliveries: number;
  completedDeliveries: number;
  failedDeliveries: number;
  returnedParcels: number;
  totalRevenue: number;
  totalCodExpected: number;
  totalCodCollected: number;
  totalCodReconciled: number;
  codShortage: number;
  codOverage: number;
  totalCommissions: number;
  totalBonuses: number;
  isClosed: boolean;
  closedAt?: string;
  closedBy?: string;
  discrepancyAcknowledged: boolean;
  notes?: string;
}
