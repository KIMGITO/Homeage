import { useRiderStore } from '../stores/riderStore';

export function useRiders() {
  const {
    riders,
    addRider,
    updateRiderStatus,
    updatePaymentModel,
    adjustCashPouch,
    adjustWalletBalance,
    clearCashPouch,
    getRiderById,
  } = useRiderStore();

  const activeRiders = riders.filter((r) => r.status === 'ACTIVE');
  const offlineRiders = riders.filter((r) => r.status === 'OFFLINE');
  const suspendedRiders = riders.filter((r) => r.status === 'SUSPENDED');

  return {
    riders,
    activeRiders,
    offlineRiders,
    suspendedRiders,
    addRider,
    updateRiderStatus,
    updatePaymentModel,
    adjustCashPouch,
    adjustWalletBalance,
    clearCashPouch,
    getRiderById,
  };
}
