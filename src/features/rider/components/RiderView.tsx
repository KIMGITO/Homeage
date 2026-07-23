import React, { useState } from 'react';
import { useDeliveries } from '../../../hooks/useDeliveries';
import { useRiders } from '../../../hooks/useRiders';
import { useAuthStore } from '../../../stores/authStore';
import { useWallet } from '../../../hooks/useWallet';
import { Delivery, FailureReason } from '../../deliveries/types/delivery';

import { RiderHeaderProfile } from './RiderHeaderProfile';
import { RiderTasksView } from './RiderTasksView';
import { RiderPouchView } from './RiderPouchView';
import { RiderWalletView } from './RiderWalletView';
import { RiderHistoryView } from './RiderHistoryView';
import { CompleteDeliverySheet } from './CompleteDeliverySheet';
import { ReportFailureSheet } from './ReportFailureSheet';
import { PendingApprovalView } from '../../auth/components/PendingApprovalView';

interface RiderViewProps {
  activeTab: string;
}

export const RiderView: React.FC<RiderViewProps> = ({ activeTab }) => {
  const { currentUser, selectedRiderId } = useAuthStore();
  const { riders, adjustCashPouch, adjustWalletBalance } = useRiders();
  const {
    activeRiderDeliveries,
    completedRiderDeliveries,
    updateStatus,
  } = useDeliveries();
  const { riderTransactions, addTransaction } = useWallet();

  const [completeModalDelivery, setCompleteModalDelivery] = useState<Delivery | null>(null);
  const [failModalDelivery, setFailModalDelivery] = useState<Delivery | null>(null);

  // If the logged in user is a Rider and pending approval, show Pending Approval Screen
  if (currentUser && currentUser.role === 'RIDER' && (currentUser.accountStatus === 'PENDING_VERIFICATION' || currentUser.accountStatus === 'REJECTED')) {
    return <PendingApprovalView rider={currentUser} />;
  }

  const activeRider = riders.find((r) => r.id === selectedRiderId) || riders[0];

  const handleStartPickup = (del: Delivery) => {
    updateStatus(del.id, 'IN_PROGRESS', activeRider.name, 'Started transit to customer');
  };

  const handleConfirmComplete = (
    deliveryId: string,
    codCollected: boolean,
    actualCodAmount: number,
    receivedReturnParcel: boolean,
    returnNotes?: string
  ) => {
    const delivery = activeRiderDeliveries.find((d) => d.id === deliveryId);
    if (!delivery || !activeRider) return;

    // Update Delivery Status
    updateStatus(
      deliveryId,
      'DELIVERED',
      activeRider.name,
      receivedReturnParcel ? `Return Parcel Attached: ${returnNotes || 'Yes'}` : 'Delivery successful',
      { codCollectedAmount: codCollected ? actualCodAmount : 0 }
    );

    // If COD was collected, add to rider cash pouch
    if (codCollected && actualCodAmount > 0) {
      adjustCashPouch(activeRider.id, actualCodAmount);
    }

    // Calculate rider commission / earnings
    if (activeRider.paymentModel === 'COMMISSION') {
      const commission = Math.round((delivery.deliveryCharge * activeRider.commissionRate) / 100);
      adjustWalletBalance(activeRider.id, commission);
      addTransaction(
        activeRider.id,
        commission,
        'COMMISSION_EARNED',
        `Commission (${activeRider.commissionRate}%) for Delivery ${delivery.id}`,
        delivery.id
      );
    } else {
      // Salary model per trip bonus
      const tripBonus = 50;
      adjustWalletBalance(activeRider.id, tripBonus);
      addTransaction(
        activeRider.id,
        tripBonus,
        'BONUS',
        `Completed Trip Bonus for Delivery ${delivery.id}`,
        delivery.id
      );
    }

    setCompleteModalDelivery(null);
  };

  const handleConfirmFail = (
    deliveryId: string,
    reason: FailureReason,
    notes?: string
  ) => {
    updateStatus(deliveryId, 'FAILED', activeRider.name, notes, { failureReason: reason });
    setFailModalDelivery(null);
  };

  return (
    <div className="max-w-lg mx-auto px-3.5 py-3 space-y-3.5 pb-24">
      {/* Rider Header & Financial Profile */}
      <RiderHeaderProfile rider={activeRider} />

      {/* RENDER ACTIVE TAB */}
      {activeTab === 'tasks' && (
        <RiderTasksView
          activeDeliveries={activeRiderDeliveries}
          onStartPickup={handleStartPickup}
          onOpenCompleteModal={setCompleteModalDelivery}
          onOpenFailModal={setFailModalDelivery}
        />
      )}

      {activeTab === 'pouch' && <RiderPouchView cashPouchAmount={activeRider.cashPouch} />}

      {activeTab === 'wallet' && (
        <RiderWalletView
          walletBalance={activeRider.walletBalance}
          riderTransactions={riderTransactions}
        />
      )}

      {activeTab === 'history' && (
        <RiderHistoryView completedDeliveries={completedRiderDeliveries} />
      )}

      {/* MODALS */}
      <CompleteDeliverySheet
        delivery={completeModalDelivery}
        onClose={() => setCompleteModalDelivery(null)}
        onConfirmComplete={handleConfirmComplete}
      />

      <ReportFailureSheet
        delivery={failModalDelivery}
        onClose={() => setFailModalDelivery(null)}
        onConfirmFail={handleConfirmFail}
      />
    </div>
  );
};
