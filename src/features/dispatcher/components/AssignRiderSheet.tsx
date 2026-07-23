import React from 'react';
import { BottomSheet } from '../../../components/mobile/BottomSheet';
import { Delivery } from '../../deliveries/types/delivery';
import { Rider } from '../../riders/types/rider';
import { Check } from 'lucide-react';
import { nativeService } from '../../../services/nativeService';

interface AssignRiderSheetProps {
  delivery: Delivery | null;
  activeRiders: Rider[];
  selectedRiderId: string;
  onSelectRider: (riderId: string) => void;
  onConfirmAssign: () => void;
  onClose: () => void;
}

export const AssignRiderSheet: React.FC<AssignRiderSheetProps> = ({
  delivery,
  activeRiders,
  selectedRiderId,
  onSelectRider,
  onConfirmAssign,
  onClose,
}) => {
  return (
    <BottomSheet
      isOpen={!!delivery}
      onClose={onClose}
      title="Assign Rider to Order"
      subtitle={delivery?.id}
    >
      <div className="space-y-3.5 text-xs">
        <div className="p-3 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-main)] space-y-1">
          <p className="font-bold text-[var(--text-main)]">{delivery?.customerName}</p>
          <p className="text-[var(--text-muted)] font-medium">{delivery?.destination}</p>
        </div>

        <div className="space-y-2">
          <label className="font-extrabold text-[var(--text-muted)] uppercase tracking-wider text-[10px]">
            Select Active Rider
          </label>
          <div className="space-y-1.5">
            {activeRiders.map((r) => (
              <button
                key={r.id}
                onClick={() => {
                  nativeService.hapticSelection();
                  onSelectRider(r.id);
                }}
                className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between transition-all ${
                  selectedRiderId === r.id
                    ? 'border-[var(--brand-primary)] bg-[var(--status-info-bg)] text-[var(--status-info-text)] ring-2 ring-[var(--brand-primary)]/20'
                    : 'border-[var(--border-main)] bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] text-[var(--text-main)]'
                }`}
              >
                <div>
                  <div className="font-bold">{r.name}</div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    {r.vehicle} • {r.plateNumber}
                  </div>
                </div>
                {selectedRiderId === r.id && (
                  <Check className="w-4 h-4 text-[var(--brand-primary)] stroke-[3]" />
                )}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={() => {
            nativeService.hapticNotification('success');
            onConfirmAssign();
          }}
          className="w-full py-3 rounded-2xl bg-neon-blue-purple text-white font-black text-xs shadow-md active:scale-98 transition-transform"
        >
          Confirm Rider Assignment
        </button>
      </div>
    </BottomSheet>
  );
};
