import React from 'react';
import { Delivery } from '../../deliveries/types/delivery';
import { DeliveryCard } from '../../../components/mobile/DeliveryCard';
import { useTrashArchiveStore } from '../../../stores/trashArchiveStore';
import { useAuthStore } from '../../../stores/authStore';
import { formatReference } from '../../../utils/reference';
import { Truck } from 'lucide-react';

interface RiderTasksViewProps {
  activeDeliveries: Delivery[];
  onStartPickup: (delivery: Delivery) => void;
  onOpenCompleteModal: (delivery: Delivery) => void;
  onOpenFailModal: (delivery: Delivery) => void;
}

export const RiderTasksView: React.FC<RiderTasksViewProps> = ({
  activeDeliveries,
  onStartPickup,
  onOpenCompleteModal,
  onOpenFailModal,
}) => {
  const { softDeleteItem, archiveItem } = useTrashArchiveStore();
  const { currentUser } = useAuthStore();

  return (
    <div className="space-y-3.5">
      <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider">
        Active Assigned Tasks ({activeDeliveries.length})
      </h3>

      <div className="space-y-3">
        {activeDeliveries.length > 0 ? (
          activeDeliveries.map((del) => {
            const refNo = del.referenceNo || formatReference('DLV', del.id, del.createdAt);
            const deleteHandler = () =>
              softDeleteItem({
                itemId: del.id,
                itemType: 'delivery',
                title: del.customerName || 'Delivery Task',
                subtitle: `${del.destination} • ${del.shopName}`,
                publicReference: refNo,
                itemData: del,
                userId: currentUser?.id,
                actorName: currentUser?.fullName,
              });

            const archiveHandler = () =>
              archiveItem({
                itemId: del.id,
                itemType: 'delivery',
                title: del.customerName || 'Delivery Task',
                subtitle: `${del.destination} • ${del.shopName}`,
                publicReference: refNo,
                itemData: del,
                userId: currentUser?.id,
                actorName: currentUser?.fullName,
              });

            if (del.status === 'ASSIGNED') {
              return (
                <DeliveryCard
                  key={del.id}
                  delivery={del}
                  primaryActionLabel="Accept & Start Journey"
                  primaryActionColor="emerald"
                  onPrimaryAction={onStartPickup}
                  onDelete={deleteHandler}
                  onArchive={archiveHandler}
                />
              );
            }

            if (del.status === 'IN_PROGRESS') {
              return (
                <DeliveryCard
                  key={del.id}
                  delivery={del}
                  primaryActionLabel="Mark Delivered"
                  primaryActionColor="emerald"
                  onPrimaryAction={onOpenCompleteModal}
                  secondaryActionLabel="Report Failure"
                  onSecondaryAction={onOpenFailModal}
                  onDelete={deleteHandler}
                  onArchive={archiveHandler}
                />
              );
            }

            return (
              <DeliveryCard
                key={del.id}
                delivery={del}
                onDelete={deleteHandler}
                onArchive={archiveHandler}
              />
            );
          })
        ) : (
          <div className="p-6 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs font-medium space-y-2">
            <Truck className="w-9 h-9 text-slate-300 dark:text-slate-700 mx-auto" />
            <p className="font-bold text-slate-800 dark:text-slate-200">No active tasks right now!</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Wait for the dispatcher to assign a delivery to your queue.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
