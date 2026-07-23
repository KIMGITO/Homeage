import React from 'react';
import { Delivery } from '../../types';
import { X, Package } from 'lucide-react';
import { DeliverySummary } from './DeliverySummary';
import { DeliveryTimeline } from './DeliveryTimeline';
import { ReferenceBadge } from './ReferenceBadge';
import { formatReference } from '../../utils/reference';

interface Props {
  delivery: Delivery | null;
  onClose: () => void;
}

export const DeliveryDetailModal: React.FC<Props> = ({ delivery, onClose }) => {
  if (!delivery) return null;

  const referenceNo =
    delivery.referenceNo || formatReference('DLV', delivery.id, delivery.createdAt);

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden my-8">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold shadow-xs">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <ReferenceBadge
                  referenceNo={referenceNo}
                  size="md"
                  className="bg-slate-800 text-amber-300 border-slate-700"
                />
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Recipient: <span className="text-slate-200 font-semibold">{delivery.customerName}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Complete Delivery Summary Component */}
          <DeliverySummary delivery={delivery} />

          {/* Complete Delivery Activity Timeline */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
            <DeliveryTimeline
              history={delivery.history}
              currentStatus={delivery.status}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 dark:bg-slate-900/90 px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-amber-400 dark:hover:bg-amber-500 dark:text-slate-950 text-white font-bold text-xs transition"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};
