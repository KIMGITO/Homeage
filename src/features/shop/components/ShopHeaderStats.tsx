import React from 'react';
import { Store, Plus } from 'lucide-react';
import { nativeService } from '../../../services/nativeService';

interface ShopHeaderStatsProps {
  shopName: string;
  shopLocation: string;
  activeCount: number;
  completedCount: number;
  onRequestPickup: () => void;
}

export const ShopHeaderStats: React.FC<ShopHeaderStatsProps> = ({
  shopName,
  shopLocation,
  activeCount,
  completedCount,
  onRequestPickup,
}) => {
  return (
    <div className="bg-neon-blue-purple rounded-3xl p-4.5 text-white shadow-md space-y-3.5 border border-white/10 transition-all duration-200">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-white/20 backdrop-blur-md text-white flex items-center justify-center font-black shrink-0 shadow-inner">
            <Store className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <h2 className="font-extrabold text-sm tracking-tight text-white leading-tight">{shopName}</h2>
            <p className="text-[11px] text-white/80 font-medium">{shopLocation}</p>
          </div>
        </div>

        <button
          onClick={() => {
            nativeService.hapticImpact('medium');
            onRequestPickup();
          }}
          className="px-3 py-2 rounded-2xl bg-white text-slate-950 font-black text-xs flex items-center gap-1 shadow-md active:scale-95 transition-transform shrink-0 hover:bg-slate-100"
        >
          <Plus className="w-3.5 h-3.5 stroke-[3]" />
          Request Pickup
        </button>
      </div>

      {/* Stats Summary Tiles */}
      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/20 text-xs">
        <div className="bg-black/20 backdrop-blur-md p-2.5 rounded-2xl border border-white/10">
          <p className="text-[9px] uppercase font-extrabold text-white/70">Active Deliveries</p>
          <p className="text-lg font-black text-amber-300 mt-0.5">{activeCount}</p>
        </div>
        <div className="bg-black/20 backdrop-blur-md p-2.5 rounded-2xl border border-white/10">
          <p className="text-[9px] uppercase font-extrabold text-white/70">Completed Total</p>
          <p className="text-lg font-black text-emerald-300 mt-0.5">{completedCount}</p>
        </div>
      </div>
    </div>
  );
};
