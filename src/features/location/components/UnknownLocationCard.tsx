import React from 'react';
import { MapPinOff, AlertCircle, PlusCircle } from 'lucide-react';

interface UnknownLocationCardProps {
  typedLocation: string;
  enteredPrice: number;
  onSaveLocation?: (name: string, price: number) => void;
  canSaveToDb?: boolean;
}

export const UnknownLocationCard: React.FC<UnknownLocationCardProps> = ({
  typedLocation,
  enteredPrice,
  onSaveLocation,
  canSaveToDb = false,
}) => {
  return (
    <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/40 text-amber-900 dark:text-amber-100 space-y-2 text-xs">
      <div className="flex items-start gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
          <MapPinOff className="w-4 h-4 stroke-[2.5]" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="font-extrabold text-xs truncate">Unverified Destination Location</h4>
            <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[9px] font-black uppercase">
              Manual Entry
            </span>
          </div>
          <p className="text-[11px] text-amber-800 dark:text-amber-300 mt-0.5 leading-snug">
            "{typedLocation}" was not matched to our pre-configured location registry.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-amber-500/20 text-[11px]">
        <div className="font-mono">
          Manual Price: <span className="font-bold text-amber-700 dark:text-amber-300">KES {enteredPrice}</span>
        </div>

        {canSaveToDb && onSaveLocation && (
          <button
            type="button"
            onClick={() => onSaveLocation(typedLocation, enteredPrice)}
            className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-[10px] hover:brightness-110 active:scale-95 transition-all shadow-xs"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Save Location to Database
          </button>
        )}
      </div>
    </div>
  );
};
