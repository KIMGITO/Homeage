import React from 'react';
import { Rider } from '../../riders/types/rider';
import { MoneyDisplay } from '../../../components/mobile/MoneyDisplay';
import { nativeService } from '../../../services/nativeService';

interface DispatcherReconcileViewProps {
  riders: Rider[];
  reconciliations: Array<{
    id: string;
    riderName: string;
    collectedCod: number;
    expectedCod: number;
    status: string;
  }>;
  onOpenReconcile: (rider: Rider) => void;
}

export const DispatcherReconcileView: React.FC<DispatcherReconcileViewProps> = ({
  riders,
  reconciliations,
  onOpenReconcile,
}) => {
  const pendingRiders = riders.filter((r) => r.cashPouch > 0);
  const totalCodUncollectedPouch = riders.reduce((sum, r) => sum + r.cashPouch, 0);

  return (
    <div className="space-y-3.5">
      {/* Total Cash Pouch Header */}
      <div className="bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 rounded-3xl p-4.5 text-white shadow-lg space-y-1.5">
        <p className="text-[10px] font-extrabold uppercase tracking-wider text-amber-200">
          Total Uncollected COD Cash in Rider Pouches
        </p>
        <MoneyDisplay amount={totalCodUncollectedPouch} size="xl" className="text-white" />
        <p className="text-[11px] text-amber-100/90 font-medium pt-1">
          Riders hand over collected cash to the central desk at shift completion.
        </p>
      </div>

      <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider">
        Riders Pending COD Handover ({pendingRiders.length})
      </h3>

      <div className="space-y-2.5">
        {pendingRiders.map((r) => (
          <div
            key={r.id}
            className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between gap-3"
          >
            <div>
              <h4 className="font-bold text-slate-900 dark:text-slate-100 text-xs">{r.name}</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                {r.vehicle} ({r.plateNumber})
              </p>
              <div className="mt-1">
                <MoneyDisplay amount={r.cashPouch} size="md" variant="warning" />
              </div>
            </div>
            <button
              onClick={() => {
                nativeService.hapticImpact('medium');
                onOpenReconcile(r);
              }}
              className="px-3.5 py-2 rounded-xl bg-amber-600 active:bg-amber-700 text-white font-black text-xs shadow-sm"
            >
              Receive Cash
            </button>
          </div>
        ))}

        {pendingRiders.length === 0 && (
          <div className="p-6 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs font-medium">
            All rider cash pouches are clean! No pending COD handovers.
          </div>
        )}
      </div>

      {/* Audit Logs of Reconciliations */}
      {reconciliations.length > 0 && (
        <div className="pt-2 space-y-2">
          <h4 className="font-extrabold text-slate-900 dark:text-slate-100 text-[10px] uppercase tracking-wider">
            Recent Cash Handover Audits
          </h4>
          <div className="space-y-2">
            {reconciliations.map((rec) => (
              <div
                key={rec.id}
                className="p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-1"
              >
                <div className="flex items-center justify-between font-bold">
                  <span className="text-slate-900 dark:text-slate-100">{rec.riderName}</span>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                      rec.status === 'MATCHED'
                        ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300'
                        : rec.status === 'SHORTAGE'
                        ? 'bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300'
                        : 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    {rec.status}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-slate-400 text-[11px]">
                  <span>Collected: KES {rec.collectedCod}</span>
                  <span>Expected: KES {rec.expectedCod}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
