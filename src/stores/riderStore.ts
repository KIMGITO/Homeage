import { create } from 'zustand';
import { Rider, RiderStatus, RiderPaymentModel } from '../features/riders/types/rider';
import { INITIAL_RIDERS } from '../services/mockData';

interface RiderState {
  riders: Rider[];
  addRider: (rider: Omit<Rider, 'id' | 'walletBalance' | 'cashPouch' | 'activeDeliveriesCount' | 'completedToday' | 'rating'>) => void;
  updateRiderStatus: (id: string, status: RiderStatus) => void;
  updatePaymentModel: (id: string, model: RiderPaymentModel, commissionRate: number, baseSalary?: number) => void;
  adjustCashPouch: (id: string, deltaAmount: number) => void;
  adjustWalletBalance: (id: string, deltaAmount: number) => void;
  clearCashPouch: (id: string) => void;
  getRiderById: (id: string) => Rider | undefined;
}

export const useRiderStore = create<RiderState>((set, get) => ({
  riders: INITIAL_RIDERS,

  addRider: (newRiderData) => {
    const newRider: Rider = {
      ...newRiderData,
      id: `rider-${Date.now()}`,
      walletBalance: 0,
      cashPouch: 0,
      activeDeliveriesCount: 0,
      completedToday: 0,
      rating: 5.0,
    };
    set((state) => ({ riders: [...state.riders, newRider] }));
  },

  updateRiderStatus: (id, status) => {
    set((state) => ({
      riders: state.riders.map((r) => (r.id === id ? { ...r, status } : r)),
    }));
  },

  updatePaymentModel: (id, model, commissionRate, baseSalary) => {
    set((state) => ({
      riders: state.riders.map((r) =>
        r.id === id ? { ...r, paymentModel: model, commissionRate, baseSalary } : r
      ),
    }));
  },

  adjustCashPouch: (id, deltaAmount) => {
    set((state) => ({
      riders: state.riders.map((r) =>
        r.id === id ? { ...r, cashPouch: Math.max(0, r.cashPouch + deltaAmount) } : r
      ),
    }));
  },

  adjustWalletBalance: (id, deltaAmount) => {
    set((state) => ({
      riders: state.riders.map((r) =>
        r.id === id ? { ...r, walletBalance: r.walletBalance + deltaAmount } : r
      ),
    }));
  },

  clearCashPouch: (id) => {
    set((state) => ({
      riders: state.riders.map((r) => (r.id === id ? { ...r, cashPouch: 0 } : r)),
    }));
  },

  getRiderById: (id) => get().riders.find((r) => r.id === id),
}));
