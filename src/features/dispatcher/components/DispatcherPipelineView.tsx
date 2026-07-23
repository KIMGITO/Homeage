import React, { useState } from 'react';
import { Delivery } from '../../deliveries/types/delivery';
import { DeliveryCard } from '../../../components/mobile/DeliveryCard';
import { nativeService } from '../../../services/nativeService';

interface DispatcherPipelineViewProps {
  pipelines: {
    newRequests: Delivery[];
    readyForDispatch: Delivery[];
    assignedOrInProgress: Delivery[];
    failedOrReturned: Delivery[];
  };
  onVerify: (delivery: Delivery) => void;
  onOpenAssignModal: (delivery: Delivery) => void;
}

export const DispatcherPipelineView: React.FC<DispatcherPipelineViewProps> = ({
  pipelines,
  onVerify,
  onOpenAssignModal,
}) => {
  const [pipelineFilter, setPipelineFilter] = useState<'NEW' | 'READY' | 'TRANSIT' | 'RETURNED'>('NEW');

  const handleFilterChange = (filter: 'NEW' | 'READY' | 'TRANSIT' | 'RETURNED') => {
    nativeService.hapticSelection();
    setPipelineFilter(filter);
  };

  return (
    <div className="space-y-3.5">
      {/* Pipeline Sub Filters */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-main)] p-1 rounded-2xl flex items-center text-[11px] font-bold">
        <button
          onClick={() => handleFilterChange('NEW')}
          className={`flex-1 py-1.5 rounded-xl transition-all ${
            pipelineFilter === 'NEW'
              ? 'bg-[var(--bg-card)] text-[var(--brand-primary)] shadow-xs border border-[var(--border-main)] font-extrabold'
              : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
          }`}
        >
          New ({pipelines.newRequests.length})
        </button>
        <button
          onClick={() => handleFilterChange('READY')}
          className={`flex-1 py-1.5 rounded-xl transition-all ${
            pipelineFilter === 'READY'
              ? 'bg-[var(--bg-card)] text-[var(--brand-primary)] shadow-xs border border-[var(--border-main)] font-extrabold'
              : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
          }`}
        >
          Ready ({pipelines.readyForDispatch.length})
        </button>
        <button
          onClick={() => handleFilterChange('TRANSIT')}
          className={`flex-1 py-1.5 rounded-xl transition-all ${
            pipelineFilter === 'TRANSIT'
              ? 'bg-[var(--bg-card)] text-[var(--brand-primary)] shadow-xs border border-[var(--border-main)] font-extrabold'
              : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
          }`}
        >
          Transit ({pipelines.assignedOrInProgress.length})
        </button>
        <button
          onClick={() => handleFilterChange('RETURNED')}
          className={`flex-1 py-1.5 rounded-xl transition-all ${
            pipelineFilter === 'RETURNED'
              ? 'bg-[var(--bg-card)] text-[var(--brand-primary)] shadow-xs border border-[var(--border-main)] font-extrabold'
              : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
          }`}
        >
          Returned ({pipelines.failedOrReturned.length})
        </button>
      </div>

      {/* List items */}
      <div className="space-y-3">
        {pipelineFilter === 'NEW' &&
          (pipelines.newRequests.length > 0 ? (
            pipelines.newRequests.map((del) => (
              <DeliveryCard
                key={del.id}
                delivery={del}
                primaryActionLabel="Verify Parcel at Desk"
                primaryActionColor="amber"
                onPrimaryAction={onVerify}
              />
            ))
          ) : (
            <div className="p-6 text-center bg-[var(--bg-card)] rounded-3xl border border-dashed border-[var(--border-main)] text-[var(--text-muted)] text-xs font-medium">
              No new unverified parcel requests.
            </div>
          ))}

        {pipelineFilter === 'READY' &&
          (pipelines.readyForDispatch.length > 0 ? (
            pipelines.readyForDispatch.map((del) => (
              <DeliveryCard
                key={del.id}
                delivery={del}
                primaryActionLabel="Assign Rider"
                primaryActionColor="indigo"
                onPrimaryAction={onOpenAssignModal}
              />
            ))
          ) : (
            <div className="p-6 text-center bg-[var(--bg-card)] rounded-3xl border border-dashed border-[var(--border-main)] text-[var(--text-muted)] text-xs font-medium">
              No parcels awaiting rider assignment.
            </div>
          ))}

        {pipelineFilter === 'TRANSIT' &&
          (pipelines.assignedOrInProgress.length > 0 ? (
            pipelines.assignedOrInProgress.map((del) => (
              <DeliveryCard key={del.id} delivery={del} />
            ))
          ) : (
            <div className="p-6 text-center bg-[var(--bg-card)] rounded-3xl border border-dashed border-[var(--border-main)] text-[var(--text-muted)] text-xs font-medium">
              No deliveries currently in transit.
            </div>
          ))}

        {pipelineFilter === 'RETURNED' &&
          (pipelines.failedOrReturned.length > 0 ? (
            pipelines.failedOrReturned.map((del) => (
              <DeliveryCard key={del.id} delivery={del} />
            ))
          ) : (
            <div className="p-6 text-center bg-[var(--bg-card)] rounded-3xl border border-dashed border-[var(--border-main)] text-[var(--text-muted)] text-xs font-medium">
              No failed or returned parcels.
            </div>
          ))}
      </div>
    </div>
  );
};
