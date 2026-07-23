import React from 'react';
import { BottomSheet } from '../../../components/mobile/BottomSheet';
import { Rider } from '../../riders/types/rider';
import { nativeService } from '../../../services/nativeService';
import { AppCurrencyInput, AppTextArea } from '../../../components/inputs';

interface ReconcileRiderSheetProps {
  rider: Rider | null;
  collectedCashInput: number;
  reconcileNotes: string;
  onChangeCollectedCash: (val: number) => void;
  onChangeNotes: (val: string) => void;
  onConfirmReconcile: () => void;
  onClose: () => void;
}

export const ReconcileRiderSheet: React.FC<ReconcileRiderSheetProps> = ({
  rider,
  collectedCashInput,
  reconcileNotes,
  onChangeCollectedCash,
  onChangeNotes,
  onConfirmReconcile,
  onClose,
}) => {
  return (
    <BottomSheet
      isOpen={!!rider}
      onClose={onClose}
      title="Reconcile Rider Cash Pouch"
      subtitle={rider?.name}
    >
      <div className="space-y-3.5 text-xs">
        <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-2xl border border-amber-200 dark:border-amber-900/60 space-y-1">
          <div className="flex justify-between font-bold text-amber-900 dark:text-amber-200">
            <span>Expected Cash Pouch:</span>
            <span>KES {rider?.cashPouch}</span>
          </div>
        </div>

        <AppCurrencyInput
          label="Actual Cash Handed Over to Desk (KES)"
          required
          value={collectedCashInput}
          onChange={(e) => onChangeCollectedCash(Number(e.target.value))}
          variant="outlined"
        />

        <AppTextArea
          label="Audit / Handover Notes"
          rows={2}
          placeholder="e.g. Received KES 4,500 cash in bank pouch"
          value={reconcileNotes}
          onChange={(e) => onChangeNotes(e.target.value)}
          variant="outlined"
        />

        <button
          onClick={() => {
            nativeService.hapticNotification('success');
            onConfirmReconcile();
          }}
          className="w-full py-3 rounded-2xl bg-amber-600 active:bg-amber-700 text-white font-black text-xs shadow-md"
        >
          Complete Cash Handover Audit
        </button>
      </div>
    </BottomSheet>
  );
};

