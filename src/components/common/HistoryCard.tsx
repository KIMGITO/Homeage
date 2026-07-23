import React from 'react';
import { Delivery } from '../../features/deliveries/types/delivery';
import { ReferenceBadge } from './ReferenceBadge';
import { DeliveryStatusBadge } from './DeliveryStatusBadge';
import { MapPin, Phone, Clock, ArrowRight, User } from 'lucide-react';
import { formatReference } from '../../utils/reference';
import { AppSwipeable } from './AppSwipeable';

interface HistoryCardProps {
  delivery: Delivery;
  onSelect?: (delivery: Delivery) => void;
  onDelete?: (delivery: Delivery) => void;
  onArchive?: (delivery: Delivery) => void;
}

export const HistoryCard: React.FC<HistoryCardProps> = ({
  delivery,
  onSelect,
  onDelete,
  onArchive,
}) => {
  const deliveryRef =
    delivery.referenceNo || formatReference('DLV', delivery.id, delivery.createdAt);

  const formattedDate = new Date(delivery.createdAt).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <AppSwipeable
      onDelete={onDelete ? () => onDelete(delivery) : undefined}
      onArchive={onArchive ? () => onArchive(delivery) : undefined}
      className="my-1"
    >
      <div
        onClick={() => onSelect && onSelect(delivery)}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-3 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition cursor-pointer"
      >
        <div className="flex items-center justify-between gap-2">
          <ReferenceBadge referenceNo={deliveryRef} size="sm" />
          <DeliveryStatusBadge status={delivery.status} size="sm" />
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs pt-0.5">
          <div>
            <span className="text-[10px] text-slate-400 font-semibold uppercase block">
              Customer
            </span>
            <p className="font-extrabold text-slate-900 dark:text-slate-100 truncate">
              {delivery.customerName}
            </p>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-semibold uppercase block">
              Destination
            </span>
            <p className="font-medium text-slate-700 dark:text-slate-300 truncate flex items-center gap-1">
              <MapPin className="w-3 h-3 text-rose-500 shrink-0" />
              <span className="truncate">{delivery.destination}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs">
          <span className="text-[10px] text-slate-600 dark:text-slate-300 flex items-center gap-1">
            <Clock className="w-3 h-3 text-slate-500" />
            {formattedDate}
          </span>
          <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
            KES {delivery.deliveryCharge.toLocaleString()}
          </span>
        </div>
      </div>
    </AppSwipeable>
  );
};

