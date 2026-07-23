import React from 'react';
import { Delivery } from '../../deliveries/types/delivery';
import { DeliveryCard } from '../../../components/mobile/DeliveryCard';
import { useTrashArchiveStore } from '../../../stores/trashArchiveStore';
import { useAuthStore } from '../../../stores/authStore';
import { formatReference } from '../../../utils/reference';

interface RiderHistoryViewProps {
  completedDeliveries: Delivery[];
}

export const RiderHistoryView: React.FC<RiderHistoryViewProps> = ({
  completedDeliveries,
}) => {
  const { softDeleteItem, archiveItem } = useTrashArchiveStore();
  const { currentUser } = useAuthStore();

  return (
    <div className="space-y-3.5">
      <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider">
        Completed Jobs History ({completedDeliveries.length})
      </h3>

      <div className="space-y-3">
        {completedDeliveries.length > 0 ? (
          completedDeliveries.map((del) => {
            const refNo = del.referenceNo || formatReference('DLV', del.id, del.createdAt);
            return (
              <DeliveryCard
                key={del.id}
                delivery={del}
                onDelete={() =>
                  softDeleteItem({
                    itemId: del.id,
                    itemType: 'delivery',
                    title: del.customerName || 'Delivery Order',
                    subtitle: `${del.destination} • ${del.shopName}`,
                    publicReference: refNo,
                    itemData: del,
                    userId: currentUser?.id,
                    actorName: currentUser?.fullName,
                  })
                }
                onArchive={() =>
                  archiveItem({
                    itemId: del.id,
                    itemType: 'delivery',
                    title: del.customerName || 'Delivery Order',
                    subtitle: `${del.destination} • ${del.shopName}`,
                    publicReference: refNo,
                    itemData: del,
                    userId: currentUser?.id,
                    actorName: currentUser?.fullName,
                  })
                }
              />
            );
          })
        ) : (
          <div className="p-6 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs font-medium">
            No completed delivery history yet.
          </div>
        )}
      </div>
    </div>
  );
};
