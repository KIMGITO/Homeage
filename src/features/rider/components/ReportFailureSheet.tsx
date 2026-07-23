import React, { useState } from 'react';
import { BottomSheet } from '../../../components/mobile/BottomSheet';
import { Delivery, FailureReason } from '../../deliveries/types/delivery';
import { nativeService } from '../../../services/nativeService';
import { AppTextArea } from '../../../components/inputs';
import { formatReference } from '../../../utils/reference';
import { AppSelect } from '../../../components/common/AppSelect';

interface ReportFailureSheetProps {
  delivery: Delivery | null;
  onClose: () => void;
  onConfirmFail: (
    deliveryId: string,
    reason: FailureReason,
    notes?: string
  ) => void;
}

export const ReportFailureSheet: React.FC<ReportFailureSheetProps> = ({
  delivery,
  onClose,
  onConfirmFail,
}) => {
  const [failReason, setFailReason] = useState<FailureReason>('CUSTOMER_NOT_AVAILABLE');
  const [failNotes, setFailNotes] = useState('');

  if (!delivery) return null;

  const publicRef = formatReference('DLV', delivery.id);

  return (
    <BottomSheet
      isOpen={!!delivery}
      onClose={onClose}
      title="Report Delivery Failure"
      subtitle={publicRef}
    >
      <div className="space-y-3.5 text-xs">
        <div className="space-y-1">
          <AppSelect
            label="Failure Reason *"
            options={[
              { value: 'CUSTOMER_UNREACHABLE', label: 'Customer Phone Unreachable' },
              { value: 'CUSTOMER_REJECTED', label: 'Customer Rejected Parcel' },
              { value: 'WRONG_ADDRESS', label: 'Wrong Delivery Address' },
              { value: 'REFUSED_COD_PAYMENT', label: 'Customer Refused COD Payment' },
              { value: 'OTHER', label: 'Other Reason' },
            ]}
            value={failReason}
            onChange={(val) => setFailReason(val as FailureReason)}
            isSearchable={false}
          />
        </div>

        <AppTextArea
          label="Detailed Notes"
          rows={2}
          placeholder="e.g. Called 5 times, phone switched off"
          value={failNotes}
          onChange={(e) => setFailNotes(e.target.value)}
          variant="outlined"
        />

        <button
          onClick={() => {
            nativeService.hapticNotification('warning');
            onConfirmFail(delivery.id, failReason, failNotes);
          }}
          className="w-full py-3.5 rounded-2xl bg-rose-600 active:bg-rose-700 text-white font-black text-xs shadow-md"
        >
          Submit Failure Report
        </button>
      </div>
    </BottomSheet>
  );
};

