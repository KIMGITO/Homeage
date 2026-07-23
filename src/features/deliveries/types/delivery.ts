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
  | 'CUSTOMER_UNREACHABLE'
  | 'WRONG_ADDRESS'
  | 'REFUSED'
  | 'DAMAGED';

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

export interface CreateDeliveryDTO {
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
  notes?: string;
}
