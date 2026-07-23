import React from 'react';
import { Bike, Star } from 'lucide-react';
import { MoneyDisplay } from '../../../components/mobile/MoneyDisplay';
import { Rider } from '../../riders/types/rider';

interface RiderHeaderProfileProps {
  rider: Rider;
}

export const RiderHeaderProfile: React.FC<RiderHeaderProfileProps> = ({ rider }) => {
  return (
    <div className="bg-neon-purple-green rounded-3xl p-4.5 text-white shadow-md space-y-3.5 border border-white/10 transition-all duration-200">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md text-white flex items-center justify-center font-black shrink-0 shadow-inner">
            <Bike className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="font-extrabold text-sm tracking-tight text-white leading-tight">{rider.name}</h2>
              <span className="px-1.5 py-0.2 rounded-md bg-white/20 text-white font-extrabold text-[10px] flex items-center gap-0.5">
                <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
                {rider.rating}
              </span>
            </div>
            <p className="text-[11px] text-white/80 font-medium mt-0.5">
              {rider.vehicle} • {rider.plateNumber}
            </p>
          </div>
        </div>
      </div>

      {/* Financial Overview Grid */}
      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/20">
        <div className="bg-black/20 backdrop-blur-md p-2.5 rounded-2xl border border-white/10">
          <p className="text-[9px] uppercase font-extrabold text-white/70">Cash Pouch (To Handover)</p>
          <MoneyDisplay amount={rider.cashPouch} size="md" variant="warning" className="mt-0.5 text-amber-300" />
        </div>

        <div className="bg-black/20 backdrop-blur-md p-2.5 rounded-2xl border border-white/10">
          <p className="text-[9px] uppercase font-extrabold text-white/70">Wallet Earnings</p>
          <MoneyDisplay amount={rider.walletBalance} size="md" variant="success" className="mt-0.5 text-emerald-300" />
        </div>
      </div>
    </div>
  );
};
