export type RiderStatus = 'ACTIVE' | 'OFFLINE' | 'SUSPENDED';

export type RiderPaymentModel = 'SALARY' | 'COMMISSION';

export interface Rider {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  plateNumber: string;
  status: RiderStatus;
  paymentModel: RiderPaymentModel;
  commissionRate?: number; // percentage e.g., 20%
  baseSalary?: number; // per month/day
  walletBalance: number;
  cashPouch: number; // Unhandovered COD cash collected
  activeDeliveriesCount: number;
  completedToday: number;
  rating: number;
}
