import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { nativeService } from '../../../services/nativeService';

interface DispatcherClosingViewProps {
  dailyClosings: Array<{
    id: string;
    date: string;
    completedDeliveries: number;
    totalDeliveryCharges: number;
    totalCommissionsPaid: number;
    netRevenue: number;
  }>;
  onOpenClosingSheet: () => void;
}

export const DispatcherClosingView: React.FC<DispatcherClosingViewProps> = ({
  dailyClosings,
  onOpenClosingSheet,
}) => {
  return (
    <div className="space-y-3.5">
      <div className="bg-slate-900 text-white p-4.5 rounded-3xl shadow-xl space-y-3 border border-slate-800">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-6 h-6 text-lime-400 shrink-0" />
          <div>
            <h3 className="font-extrabold text-sm">End of Day Ledger Audit</h3>
            <p className="text-[11px] text-slate-400">Reconcile revenue, commissions, and charges</p>
          </div>
        </div>

        <button
          onClick={() => {
            nativeService.hapticImpact('heavy');
            onOpenClosingSheet();
          }}
          className="w-full py-2.5 rounded-2xl bg-lime-400 text-slate-950 font-black text-xs shadow-md active:scale-98 transition-transform"
        >
          Execute Daily Ledger Closing
        </button>
      </div>

      {/* Closing History */}
      <div className="space-y-2">
        <h4 className="font-extrabold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider">
          Historical Closed Ledgers
        </h4>
        <div className="space-y-2.5">
          {dailyClosings.map((c) => (
            <div
              key={c.id}
              className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs"
            >
              <div className="flex items-center justify-between font-bold border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="text-slate-900 dark:text-slate-100">{c.date} ({c.id})</span>
                <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 rounded-md font-extrabold text-[10px]">
                  CLOSED
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-slate-600 dark:text-slate-400 font-medium text-[11px] pt-1">
                <div>Completed: <strong className="text-slate-900 dark:text-slate-100">{c.completedDeliveries}</strong></div>
                <div>Charges: <strong className="text-slate-900 dark:text-slate-100">KES {c.totalDeliveryCharges}</strong></div>
                <div>Commissions: <strong className="text-slate-900 dark:text-slate-100">KES {c.totalCommissionsPaid}</strong></div>
                <div>Net Revenue: <strong className="text-emerald-700 dark:text-emerald-400">KES {c.netRevenue}</strong></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
