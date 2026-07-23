import React from 'react';
import { Check, AlertTriangle, Info } from 'lucide-react';

interface PriceSuggestionProps {
  standardPrice: number;
  enteredPrice: number;
  locationName?: string;
  onResetToStandard?: () => void;
}

export const PriceSuggestion: React.FC<PriceSuggestionProps> = ({
  standardPrice,
  enteredPrice,
  locationName,
  onResetToStandard,
}) => {
  const isNegotiated = enteredPrice !== standardPrice;
  const difference = enteredPrice - standardPrice;

  if (!isNegotiated) {
    return (
      <div className="p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 flex items-center justify-between text-xs font-bold">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0">
            <Check className="w-4 h-4 stroke-[3]" />
          </div>
          <div>
            <span className="block text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              ✓ Standard Price Applied
            </span>
            <span className="text-xs">KES {standardPrice} {locationName ? `for ${locationName}` : ''}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/40 text-amber-800 dark:text-amber-200 space-y-1.5 text-xs font-bold">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
          <span className="font-extrabold uppercase tracking-wider text-[10px] text-amber-600 dark:text-amber-400">
            Negotiated Price Entered
          </span>
        </div>
        <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[10px] uppercase font-black">
          ⚠ Awaiting Dispatcher Approval
        </span>
      </div>

      <div className="flex items-center justify-between pt-1 border-t border-amber-500/20">
        <div className="space-y-0.5">
          <p className="text-xs font-extrabold">
            Entered: <span className="text-amber-600 dark:text-amber-400">KES {enteredPrice}</span>{' '}
            <span className="text-[10px] font-normal opacity-80">(Standard: KES {standardPrice})</span>
          </p>
          <p className="text-[10px] text-amber-700 dark:text-amber-300 font-mono">
            Variance: {difference > 0 ? `+KES ${difference}` : `-KES ${Math.abs(difference)}`}
          </p>
        </div>

        {onResetToStandard && (
          <button
            type="button"
            onClick={onResetToStandard}
            className="px-2.5 py-1 rounded-xl bg-amber-500 text-slate-950 font-black text-[10px] hover:brightness-110 active:scale-95 transition-all shadow-xs"
          >
            Reset to Standard
          </button>
        )}
      </div>
    </div>
  );
};
