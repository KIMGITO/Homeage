import React from 'react';
import { Rider } from '../../riders/types/rider';
import { RiderCard } from '../../../components/mobile/RiderCard';
import { UserPlus } from 'lucide-react';
import { nativeService } from '../../../services/nativeService';

interface DispatcherRidersViewProps {
  riders: Rider[];
  onOpenAddRider: () => void;
  onOpenReconcile: (rider: Rider) => void;
  onToggleRiderStatus: (rider: Rider) => void;
}

export const DispatcherRidersView: React.FC<DispatcherRidersViewProps> = ({
  riders,
  onOpenAddRider,
  onOpenReconcile,
  onToggleRiderStatus,
}) => {
  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between">
        <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider">
          Rider Roster ({riders.length})
        </h3>
        <button
          onClick={() => {
            nativeService.hapticImpact('medium');
            onOpenAddRider();
          }}
          className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-amber-400 text-lime-400 dark:text-slate-950 font-bold text-xs flex items-center gap-1 shadow-sm"
        >
          <UserPlus className="w-3.5 h-3.5" />
          Onboard Rider
        </button>
      </div>

      <div className="space-y-3">
        {riders.map((r) => (
          <RiderCard
            key={r.id}
            rider={r}
            onReconcileCod={onOpenReconcile}
            onToggleStatus={onToggleRiderStatus}
          />
        ))}
      </div>
    </div>
  );
};
