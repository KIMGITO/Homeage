import React, { useState } from 'react';
import { BottomSheet } from '../../../components/mobile/BottomSheet';
import { Delivery } from '../../deliveries/types/delivery';
import { Banknote, RotateCcw } from 'lucide-react';
import { nativeService } from '../../../services/nativeService';
import { AppCurrencyInput, AppInput } from '../../../components/inputs';
import { formatReference } from '../../../utils/reference';

interface CompleteDeliverySheetProps {
  delivery: Delivery | null;
  onClose: () => void;
  onConfirmComplete: (
    deliveryId: string,
    codCollected: boolean,
    actualCodAmount: number,
    receivedReturnParcel: boolean,
    returnNotes?: string
  ) => void;
}

export const CompleteDeliverySheet: React.FC<CompleteDeliverySheetProps> = ({
  delivery,
  onClose,
  onConfirmComplete,
}) => {
  const [codCollected, setCodCollected] = useState(true);
  const [actualCodAmount, setActualCodAmount] = useState(delivery?.codAmount || 0);
  const [receivedReturnParcel, setReceivedReturnParcel] = useState(false);
  const [returnNotes, setReturnNotes] = useState('');

  if (!delivery) return null;

  const publicRef = formatReference('DLV', delivery.id);

  return (
    <BottomSheet
      isOpen={!!delivery}
      onClose={onClose}
      title="Complete Delivery"
      subtitle={publicRef}
    >
      <div className="space-y-3.5 text-xs">
        {delivery.paymentType === 'COD' && (
          <div className="p-3 bg-[var(--status-success-bg)] rounded-2xl border border-[var(--status-success-border)] space-y-2">
            <label className="flex items-center justify-between font-extrabold text-[var(--status-success-text)] cursor-pointer">
              <span className="flex items-center gap-1.5">
                <Banknote className="w-4 h-4 text-[var(--status-success-text)]" />
                COD Cash Collected?
              </span>
              <input
                type="checkbox"
                checked={codCollected}
                onChange={(e) => setCodCollected(e.target.checked)}
                className="w-4 h-4 text-[var(--status-success-text)] rounded accent-emerald-600"
              />
            </label>

            {codCollected && (
              <div className="pt-1">
                <AppCurrencyInput
                  label="Amount Collected (KES)"
                  value={actualCodAmount}
                  onChange={(e) => setActualCodAmount(Number(e.target.value))}
                  currencySymbol="KES"
                  variant="outlined"
                />
              </div>
            )}
          </div>
        )}

        {delivery.hasReturnParcel && (
          <div className="p-3 bg-purple-50 dark:bg-purple-950/40 rounded-2xl border border-purple-200 dark:border-purple-900/60 space-y-2">
            <label className="flex items-center justify-between font-extrabold text-purple-900 dark:text-purple-200 cursor-pointer">
              <span className="flex items-center gap-1.5">
                <RotateCcw className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                Received Return Parcel from Customer?
              </span>
              <input
                type="checkbox"
                checked={receivedReturnParcel}
                onChange={(e) => setReceivedReturnParcel(e.target.checked)}
                className="w-4 h-4 text-purple-600 rounded accent-purple-600"
              />
            </label>

            {receivedReturnParcel && (
              <AppInput
                placeholder="Return item condition notes"
                value={returnNotes}
                onChange={(e) => setReturnNotes(e.target.value)}
                variant="outlined"
              />
            )}
          </div>
        )}

        <button
          onClick={() => {
            nativeService.hapticNotification('success');
            onConfirmComplete(
              delivery.id,
              codCollected,
              actualCodAmount,
              receivedReturnParcel,
              returnNotes
            );
          }}
          className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-98 transition-transform text-white font-black text-xs shadow-md"
        >
          Confirm Delivery Success
        </button>
      </div>
    </BottomSheet>
  );
};
