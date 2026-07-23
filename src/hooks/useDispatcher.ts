import { useDeliveryStore } from '../stores/deliveryStore';
import { useRiderStore } from '../stores/riderStore';
import { useWalletStore } from '../stores/walletStore';
import { useClosingStore } from '../stores/closingStore';

export function useDispatcher() {
  const { deliveries, updateStatus, markCodReconciled } = useDeliveryStore();
  const { riders, adjustCashPouch, adjustWalletBalance, clearCashPouch } = useRiderStore();
  const { reconcileCod, addTransaction } = useWalletStore();
  const { performDailyClosing, dailyClosings } = useClosingStore();

  const verifyParcel = (deliveryId: string, notes?: string) => {
    updateStatus(deliveryId, 'READY_FOR_DISPATCH', 'Dispatcher Desk', notes || 'Parcel physically verified');
  };

  const assignRider = (deliveryId: string, riderId: string) => {
    const rider = riders.find((r) => r.id === riderId);
    if (!rider) return;

    updateStatus(deliveryId, 'ASSIGNED', 'Dispatcher', `Assigned to ${rider.name}`, {
      assignedRiderId: rider.id,
      assignedRiderName: rider.name,
    });
  };

  const processRiderCodHandover = (
    riderId: string,
    collectedCash: number,
    dispatcherName: string,
    notes?: string
  ) => {
    const rider = riders.find((r) => r.id === riderId);
    if (!rider) return;

    // Calculate un-reconciled COD expected for this rider
    const unrecDeliveries = deliveries.filter(
      (d) => d.assignedRiderId === riderId && d.status === 'DELIVERED' && !d.codReconciled && d.paymentType === 'COD'
    );

    const expectedCod = unrecDeliveries.reduce((sum, d) => sum + (d.codCollectedAmount || d.codAmount || 0), 0);

    const rec = reconcileCod(
      riderId,
      rider.name,
      expectedCod,
      collectedCash,
      dispatcherName,
      notes
    );

    // Mark deliveries reconciled
    const delIds = unrecDeliveries.map((d) => d.id);
    markCodReconciled(delIds);

    // Reset or adjust rider cash pouch
    clearCashPouch(riderId);

    // Record wallet transaction for handover
    addTransaction(
      riderId,
      -collectedCash,
      'COD_HANDOVER',
      `COD Cash Handover to Dispatcher (${rec.status})`,
      rec.id
    );

    return rec;
  };

  const executeDailyClosing = (closedBy: string, notes?: string) => {
    const today = new Date().toISOString().split('T')[0];

    const completed = deliveries.filter((d) => d.status === 'DELIVERED');
    const failed = deliveries.filter((d) => d.status === 'FAILED');

    const totalDeliveryCharges = completed.reduce((sum, d) => sum + d.deliveryCharge, 0);
    const totalCodExpected = completed
      .filter((d) => d.paymentType === 'COD')
      .reduce((sum, d) => sum + d.codAmount, 0);
    const totalCodCollected = completed
      .filter((d) => d.paymentType === 'COD')
      .reduce((sum, d) => sum + (d.codCollectedAmount || d.codAmount), 0);

    // Calculate commissions paid
    let totalCommissionsPaid = 0;
    completed.forEach((d) => {
      if (d.assignedRiderId) {
        const rider = riders.find((r) => r.id === d.assignedRiderId);
        if (rider && rider.paymentModel === 'COMMISSION') {
          totalCommissionsPaid += Math.round((d.deliveryCharge * rider.commissionRate) / 100);
        }
      }
    });

    const netRevenue = totalDeliveryCharges - totalCommissionsPaid;
    const discrepanciesCount = deliveries.filter(
      (d) => d.status === 'DELIVERED' && d.paymentType === 'COD' && d.codCollectedAmount !== d.codAmount
    ).length;

    return performDailyClosing({
      date: today,
      totalDeliveries: deliveries.length,
      completedDeliveries: completed.length,
      failedDeliveries: failed.length,
      totalDeliveryCharges,
      totalCodExpected,
      totalCodCollected,
      totalCommissionsPaid,
      netRevenue,
      discrepanciesCount,
      closedBy,
      notes,
    });
  };

  return {
    verifyParcel,
    assignRider,
    processRiderCodHandover,
    executeDailyClosing,
    dailyClosings,
  };
}
