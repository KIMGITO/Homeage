import React from 'react';
import { BottomSheet } from '../../../components/mobile/BottomSheet';
import { nativeService } from '../../../services/nativeService';

interface DailyClosingSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onExecuteClosing: () => void;
}

export const DailyClosingSheet: React.FC<DailyClosingSheetProps> = ({
  isOpen,
  onClose,
  onExecuteClosing,
}) => {
  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Execute End-of-Day Closing"
      subtitle="Finalize daily courier financials"
    >
      <div className="space-y-4 text-xs">
        <p className="text-slate-600 dark:text-slate-300 font-medium">
          This operation audits all completed deliveries, calculates commissions paid, verifies COD collections, and closes the day ledger.
        </p>

        <button
          onClick={() => {
            nativeService.hapticNotification('success');
            onExecuteClosing();
          }}
          className="w-full py-3.5 rounded-2xl bg-lime-400 text-slate-950 font-black text-xs shadow-md"
        >
          Confirm & Execute Day Closing
        </button>
      </div>
    </BottomSheet>
  );
};
