import React from 'react';
import { Receipt } from 'lucide-react';
import { MoneyDisplay } from '../../../components/mobile/MoneyDisplay';

interface RiderPouchViewProps {
  cashPouchAmount: number;
}

export const RiderPouchView: React.FC<RiderPouchViewProps> = ({ cashPouchAmount }) => {
  return (
    <div className="space-y-3.5">
      <div className="bg-[var(--status-warning-bg)] rounded-3xl p-4.5 border border-[var(--status-warning-border)] text-[var(--status-warning-text)] space-y-2">
        <div className="flex items-center gap-2">
          <Receipt className="w-5 h-5 text-[var(--status-warning-text)] shrink-0" />
          <div>
            <h3 className="font-extrabold text-xs">Rider Cash Pouch</h3>
            <p className="text-[11px] opacity-90">Un-handovered COD Cash collected from customers</p>
          </div>
        </div>
        <div className="pt-1">
          <MoneyDisplay amount={cashPouchAmount} size="xl" variant="warning" />
        </div>
        <p className="text-[10px] opacity-80 font-medium">
          Deliver this cash to the central dispatcher desk at the end of your shift for reconciliation.
        </p>
      </div>
    </div>
  );
};
