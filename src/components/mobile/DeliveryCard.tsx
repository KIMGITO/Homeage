import React from 'react';
import { motion } from 'motion/react';
import { Delivery } from '../../features/deliveries/types/delivery';
import { StatusBadge } from './StatusBadge';
import { MoneyDisplay } from './MoneyDisplay';
import { ReferenceBadge } from '../common/ReferenceBadge';
import { DeliveryStatusBadge } from '../common/DeliveryStatusBadge';
import { SwipeableListItem } from '../common/SwipeableListItem';
import { formatReference } from '../../utils/reference';
import {
  MapPin,
  Phone,
  Banknote,
  RotateCcw,
  ChevronRight,
  Clock,
  ArrowRight,
  FileText,
} from 'lucide-react';
import { nativeService } from '../../services/nativeService';

interface DeliveryCardProps {
  delivery: Delivery;
  onSelect?: (delivery: Delivery) => void;
  primaryActionLabel?: string;
  onPrimaryAction?: (delivery: Delivery) => void;
  primaryActionColor?: 'indigo' | 'emerald' | 'amber' | 'rose' | 'slate';
  secondaryActionLabel?: string;
  onSecondaryAction?: (delivery: Delivery) => void;
  onDelete?: () => void;
  onArchive?: () => void;
}

export const DeliveryCard: React.FC<DeliveryCardProps> = ({
  delivery,
  onSelect,
  primaryActionLabel,
  onPrimaryAction,
  primaryActionColor = 'indigo',
  secondaryActionLabel,
  onSecondaryAction,
  onDelete,
  onArchive,
}) => {
  const primaryBtnColor = {
    indigo: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs',
    emerald: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs',
    amber: 'bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold shadow-xs',
    rose: 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs',
    slate: 'bg-slate-100 dark:bg-slate-800 text-[var(--text-main)]',
  }[primaryActionColor];

  const timeFormatted = new Date(delivery.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const cardNode = (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15 }}
      className="bg-[var(--bg-surface)] rounded-2xl shadow-xs p-3 space-y-2.5 transition-all"
    >
      {/* Top Header: Public Reference Number, Time & Status */}
      <div className="flex items-center justify-between gap-2 pb-1">
        <div className="flex items-center gap-2">
          <ReferenceBadge
            referenceNo={
              delivery.referenceNo ||
              formatReference('DLV', delivery.id, delivery.createdAt)
            }
            size="sm"
          />
          <span className="text-[11px] font-medium text-[var(--text-muted)] flex items-center gap-1">
            <Clock className="w-3 h-3 text-[var(--text-muted)]" />
            {timeFormatted}
          </span>
        </div>
        <DeliveryStatusBadge status={delivery.status} size="sm" />
      </div>

      {/* Origin -> Destination Route Card */}
      <div className="space-y-2 bg-[var(--bg-card)]/70 p-2.5 rounded-xl text-xs">
        {/* Origin / Shop */}
        <div className="flex items-start gap-2">
          <div className="w-5 h-5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5 font-bold text-[10px]">
            S
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-[var(--text-main)] truncate text-xs">{delivery.shopName}</p>
            <p className="text-[10px] text-[var(--text-muted)] font-medium">Pickup Point</p>
          </div>
          <a
            href={`tel:${delivery.shopPhone}`}
            onClick={(e) => {
              e.stopPropagation();
              nativeService.hapticImpact('light');
            }}
            className="p-1 rounded-full bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-main)] active:scale-95"
          >
            <Phone className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Route Connecting Line */}
        <div className="pl-2 border-l border-dashed border-[var(--text-muted)]/30 ml-2.5 my-0.5 h-1.5" />

        {/* Destination / Customer */}
        <div className="flex items-start gap-2">
          <div className="w-5 h-5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 mt-0.5 font-bold text-[10px]">
            C
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-[var(--text-main)] truncate text-xs">{delivery.customerName}</p>
              <a
                href={`tel:${delivery.customerPhone}`}
                onClick={(e) => {
                  e.stopPropagation();
                  nativeService.hapticImpact('light');
                }}
                className="p-1 rounded-full bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-main)] active:scale-95"
              >
                <Phone className="w-3.5 h-3.5" />
              </a>
            </div>
            <p className="text-xs text-[var(--text-main)] font-medium flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
              <span className="truncate">{delivery.destination}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Charge & COD Financial Tags */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="px-2 py-0.5 rounded-lg bg-[var(--bg-card)] text-[var(--text-muted)] font-medium text-[10px]">
            {delivery.deliveryType === 'WITHIN_CBD' ? 'CBD (KES ' + delivery.deliveryCharge + ')' : 'Outside CBD (KES ' + delivery.deliveryCharge + ')'}
          </span>

          {delivery.hasReturnParcel && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 font-semibold text-[10px]">
              <RotateCcw className="w-3 h-3" />
              Return Parcel
            </span>
          )}
        </div>

        {/* Payment Tag */}
        {delivery.paymentType === 'COD' ? (
          <div className="flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-xl">
            <Banknote className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <div className="text-right">
              <span className="text-[8px] uppercase font-semibold text-emerald-700 dark:text-emerald-400 block leading-none">COD Cash</span>
              <MoneyDisplay amount={delivery.codAmount} size="sm" variant="success" />
            </div>
          </div>
        ) : (
          <span className="px-2 py-0.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-semibold text-[11px]">
            Paid Order
          </span>
        )}
      </div>

      {/* Assigned Rider Info */}
      {delivery.assignedRiderName && (
        <div className="flex items-center justify-between p-2 rounded-xl bg-[var(--bg-card)] text-xs">
          <span className="text-[var(--text-muted)] font-normal text-[11px]">Assigned Rider:</span>
          <span className="font-semibold text-[var(--text-main)]">{delivery.assignedRiderName}</span>
        </div>
      )}

      {/* Notes preview */}
      {delivery.notes && (
        <div className="p-2 rounded-xl bg-amber-500/10 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-1.5">
          <FileText className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
          <p className="line-clamp-2">{delivery.notes}</p>
        </div>
      )}

      {/* Action Buttons */}
      {(primaryActionLabel || secondaryActionLabel || onSelect) && (
        <div className="pt-1 flex items-center gap-2">
          {secondaryActionLabel && onSecondaryAction && (
            <button
              onClick={() => {
                nativeService.hapticImpact('light');
                onSecondaryAction(delivery);
              }}
              className="flex-1 py-2 px-3 rounded-full text-[var(--text-main)] font-semibold text-xs bg-[var(--bg-card)] hover:bg-[var(--bg-surface)] active:scale-98 transition-all cursor-pointer"
            >
              {secondaryActionLabel}
            </button>
          )}

          {primaryActionLabel && onPrimaryAction && (
            <button
              onClick={() => {
                nativeService.hapticImpact('medium');
                onPrimaryAction(delivery);
              }}
              className={`flex-1 py-2.5 px-3 rounded-full font-semibold text-xs shadow-xs flex items-center justify-center gap-1.5 transition-transform active:scale-98 cursor-pointer ${primaryBtnColor}`}
            >
              <span>{primaryActionLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {onSelect && !primaryActionLabel && (
            <button
              onClick={() => {
                nativeService.hapticSelection();
                onSelect(delivery);
              }}
              className="w-full py-2 px-3 rounded-full bg-[var(--bg-card)] text-[var(--text-main)] font-semibold text-xs flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>View Details</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </motion.div>
  );

  if (onDelete || onArchive) {
    return (
      <SwipeableListItem onDelete={onDelete} onArchive={onArchive}>
        {cardNode}
      </SwipeableListItem>
    );
  }

  return cardNode;
};

