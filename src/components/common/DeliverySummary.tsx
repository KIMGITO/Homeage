import React from 'react';
import { Delivery } from '../../features/deliveries/types/delivery';
import { ReferenceBadge } from './ReferenceBadge';
import { DeliveryStatusBadge } from './DeliveryStatusBadge';
import {
  User,
  Phone,
  MapPin,
  Banknote,
  Building2,
  Bike,
  FileText,
  RotateCcw,
  AlertTriangle,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { formatReference } from '../../utils/reference';

interface DeliverySummaryProps {
  delivery: Delivery;
  className?: string;
}

export const DeliverySummary: React.FC<DeliverySummaryProps> = ({
  delivery,
  className = '',
}) => {
  const deliveryRef =
    delivery.referenceNo || formatReference('DLV', delivery.id, delivery.createdAt);

  const returnParcelRef =
    delivery.returnParcelReferenceNo ||
    formatReference('PCL', `${delivery.id}-PCL`, delivery.createdAt);

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Header card with public reference & status */}
      <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-3 shadow-md">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <ReferenceBadge
              referenceNo={deliveryRef}
              size="lg"
              className="bg-slate-800 text-amber-400 border-slate-700"
            />
          </div>
          <DeliveryStatusBadge status={delivery.status} size="md" />
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400 pt-1 border-t border-slate-800">
          <span className="flex items-center gap-1 font-mono">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            Created {new Date(delivery.createdAt).toLocaleString()}
          </span>
          <span className="font-semibold text-slate-300">
            {delivery.deliveryType === 'WITHIN_CBD' ? 'CBD Delivery' : 'Outside CBD'}
          </span>
        </div>
      </div>

      {/* Failure reason banner if status is FAILED */}
      {delivery.status === 'FAILED' && (
        <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div className="text-xs space-y-0.5">
            <p className="font-extrabold text-rose-950 dark:text-rose-100">
              Delivery Attempt Unsuccessful
            </p>
            <p className="text-rose-700 dark:text-rose-300 font-medium">
              Reason: {delivery.failureReason?.replace(/_/g, ' ') || 'Could not complete delivery'}
            </p>
            {delivery.failureNotes && (
              <p className="italic text-rose-600 dark:text-rose-400 mt-1">
                "{delivery.failureNotes}"
              </p>
            )}
          </div>
        </div>
      )}

      {/* Customer & Location Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Origin Shop */}
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 text-xs space-y-1.5">
          <div className="flex items-center gap-1.5 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
            <Building2 className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
            <span>Pickup Shop</span>
          </div>
          <p className="font-extrabold text-slate-900 dark:text-slate-100 text-sm">
            {delivery.shopName}
          </p>
          <a
            href={`tel:${delivery.shopPhone}`}
            className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-mono text-[11px] hover:text-emerald-600"
          >
            <Phone className="w-3.5 h-3.5" />
            {delivery.shopPhone}
          </a>
        </div>

        {/* Customer Destination */}
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 text-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
              <User className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
              <span>Recipient Customer</span>
            </div>
            <a
              href={`tel:${delivery.customerPhone}`}
              className="px-2 py-0.5 rounded-lg bg-emerald-600 text-white font-bold text-[10px] flex items-center gap-1 shadow-xs"
            >
              <Phone className="w-3 h-3" />
              Call
            </a>
          </div>
          <p className="font-extrabold text-slate-900 dark:text-slate-100 text-sm">
            {delivery.customerName}
          </p>
          <p className="text-slate-600 dark:text-slate-400 font-mono text-[11px]">
            {delivery.customerPhone}
          </p>
          <p className="text-slate-800 dark:text-slate-200 font-medium flex items-start gap-1 pt-0.5">
            <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
            <span>{delivery.destination}</span>
          </p>
        </div>
      </div>

      {/* Logistics & Financial Breakdown */}
      <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 space-y-3">
        <h5 className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-400 tracking-wider">
          Payment & Logistics Breakdown
        </h5>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
          <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-800">
            <span className="text-[10px] text-slate-600 dark:text-slate-300 font-medium block">
              Delivery Charge
            </span>
            <span className="font-extrabold text-emerald-600 dark:text-emerald-400 text-sm mt-0.5 block">
              KES {delivery.deliveryCharge.toLocaleString()}
            </span>
          </div>

          <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-800">
            <span className="text-[10px] text-slate-600 dark:text-slate-300 font-medium block">
              Payment Method
            </span>
            <span className="font-extrabold text-slate-900 dark:text-slate-100 text-sm mt-0.5 block">
              {delivery.paymentType === 'COD' ? 'Cash on Delivery' : 'Prepaid'}
            </span>
          </div>

          <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-800 col-span-2 sm:col-span-1">
            <span className="text-[10px] text-slate-600 dark:text-slate-300 font-medium block">
              COD Amount
            </span>
            <span className="font-extrabold text-amber-600 dark:text-amber-400 text-sm mt-0.5 block">
              {delivery.paymentType === 'COD'
                ? `KES ${delivery.codAmount.toLocaleString()}`
                : 'N/A'}
            </span>
          </div>
        </div>

        {/* Return Parcel Banner */}
        {delivery.hasReturnParcel && (
          <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-800 flex items-start gap-2.5 text-xs text-purple-900 dark:text-purple-200">
            <RotateCcw className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-purple-950 dark:text-purple-100">
                  Return Parcel Attached
                </span>
                <ReferenceBadge
                  referenceNo={returnParcelRef}
                  size="sm"
                  className="bg-purple-100 dark:bg-purple-900 text-purple-900 dark:text-purple-100 border-purple-300"
                />
              </div>
              {delivery.returnParcelNotes && (
                <p className="text-[11px] font-medium text-purple-800 dark:text-purple-300">
                  Notes: {delivery.returnParcelNotes}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Personnel Details (Dispatcher & Rider) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-slate-500" />
            <div>
              <span className="text-[10px] text-slate-600 dark:text-slate-300 font-semibold block">
                Central Dispatcher
              </span>
              <span className="font-extrabold text-slate-900 dark:text-slate-100">
                Hub Desk
              </span>
            </div>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bike className="w-4 h-4 text-indigo-500" />
            <div>
              <span className="text-[10px] text-slate-600 dark:text-slate-300 font-semibold block">
                Assigned Rider
              </span>
              <span className="font-extrabold text-slate-900 dark:text-slate-100">
                {delivery.assignedRiderName || 'Awaiting Dispatch'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Notes */}
      {delivery.notes && (
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-300/60 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
          <FileText className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block text-[10px] uppercase tracking-wider text-amber-800 dark:text-amber-300">
              Special Instructions / Notes
            </span>
            <p className="mt-0.5 font-medium">{delivery.notes}</p>
          </div>
        </div>
      )}
    </div>
  );
};
