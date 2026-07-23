import React from 'react';
import { BottomSheet } from '../../../components/mobile/BottomSheet';
import { Delivery } from '../../deliveries/types/delivery';
import { DeliverySummary } from '../../../components/common/DeliverySummary';
import { DeliveryTimeline } from '../../../components/common/DeliveryTimeline';
import { formatReference } from '../../../utils/reference';

interface ShopAuditTrailSheetProps {
  selectedDelivery: Delivery | null;
  onClose: () => void;
}

export const ShopAuditTrailSheet: React.FC<ShopAuditTrailSheetProps> = ({
  selectedDelivery,
  onClose,
}) => {
  const referenceNo = selectedDelivery
    ? selectedDelivery.referenceNo ||
      formatReference('DLV', selectedDelivery.id, selectedDelivery.createdAt)
    : '';

  return (
    <BottomSheet
      isOpen={!!selectedDelivery}
      onClose={onClose}
      title={selectedDelivery ? `Delivery ${referenceNo}` : ''}
      subtitle={selectedDelivery?.customerName ? `Destination: ${selectedDelivery.destination}` : undefined}
    >
      {selectedDelivery && (
        <div className="space-y-6 text-xs pb-6">
          {/* Complete Delivery Summary Card */}
          <DeliverySummary delivery={selectedDelivery} />

          {/* Interactive Modern Delivery Activity Timeline */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <DeliveryTimeline
              history={selectedDelivery.history}
              currentStatus={selectedDelivery.status}
            />
          </div>
        </div>
      )}
    </BottomSheet>
  );
};
