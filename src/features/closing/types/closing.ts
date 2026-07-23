export interface DailyClosing {
  id: string;
  date: string;
  totalDeliveries: number;
  completedDeliveries: number;
  failedDeliveries: number;
  totalDeliveryCharges: number;
  totalCodExpected: number;
  totalCodCollected: number;
  totalCommissionsPaid: number;
  netRevenue: number;
  discrepanciesCount: number;
  closedBy: string;
  closedAt: string;
  isClosed: boolean;
  notes?: string;
}
