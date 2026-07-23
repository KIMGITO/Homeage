import React from 'react';
import { Rider } from '../../features/riders/types/rider';
import { StatusBadge } from './StatusBadge';
import { MoneyDisplay } from './MoneyDisplay';
import { Bike, Phone, Star, Receipt } from 'lucide-react';
import { nativeService } from '../../services/nativeService';

interface RiderCardProps {
  rider: Rider;
  onSelect?: (rider: Rider) => void;
  onReconcileCod?: (rider: Rider) => void;
  onToggleStatus?: (rider: Rider) => void;
}

export const RiderCard: React.FC<RiderCardProps> = ({
  rider,
  onReconcileCod,
  onToggleStatus,
}) => {
  return (
    <div className="bg-[var(--bg-surface)] rounded-2xl shadow-xs p-3.5 space-y-3 transition-colors duration-200">
      {/* Rider Header */}
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold text-base flex items-center justify-center shrink-0">
            <Bike className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h4 className="font-semibold text-[var(--text-main)] text-sm tracking-tight">{rider.name}</h4>
              <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.2 rounded-full">
                <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                {rider.rating}
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)] font-normal">
              {rider.vehicle} • <span className="font-mono text-[var(--text-main)]">{rider.plateNumber}</span>
            </p>
          </div>
        </div>

        <StatusBadge status={rider.status} size="sm" />
      </div>

      {/* Model & Earnings Stats Grid */}
      <div className="grid grid-cols-2 gap-2 text-xs bg-[var(--bg-card)]/70 p-2.5 rounded-xl">
        <div>
          <span className="text-[10px] uppercase font-semibold text-[var(--text-muted)] block">
            Payment Model
          </span>
          <span className="font-semibold text-[var(--text-main)] text-xs">
            {rider.paymentModel === 'COMMISSION'
              ? `${rider.commissionRate}% Commission`
              : `Salary (KES ${rider.baseSalary}/day)`}
          </span>
        </div>
        <div>
          <span className="text-[10px] uppercase font-semibold text-[var(--text-muted)] block">
            Wallet Balance
          </span>
          <MoneyDisplay amount={rider.walletBalance} size="sm" variant="success" />
        </div>
      </div>

      {/* Cash Pouch Indicator (Un-handovered COD) */}
      <div
        className={`p-2.5 rounded-xl flex items-center justify-between text-xs ${
          rider.cashPouch > 0
            ? 'bg-amber-50/80 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
            : 'bg-[var(--bg-card)]/70 text-[var(--text-muted)]'
        }`}
      >
        <div className="flex items-center gap-2">
          <Receipt className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <div>
            <span className="font-semibold block text-[11px] leading-tight">
              Cash Pouch (Uncollected COD)
            </span>
            <MoneyDisplay amount={rider.cashPouch} size="sm" variant={rider.cashPouch > 0 ? 'warning' : 'neutral'} />
          </div>
        </div>

        {rider.cashPouch > 0 && onReconcileCod && (
          <button
            onClick={() => {
              nativeService.hapticImpact('medium');
              onReconcileCod(rider);
            }}
            className="px-3 py-1.5 rounded-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-[11px] shadow-xs active:scale-95 transition-transform cursor-pointer"
          >
            Handover Cash
          </button>
        )}
      </div>

      {/* Footer Controls */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <a
          href={`tel:${rider.phone}`}
          onClick={() => nativeService.hapticImpact('light')}
          className="py-1.5 px-3 rounded-full bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] text-[var(--text-main)] font-semibold text-xs flex items-center gap-1.5 transition-colors"
        >
          <Phone className="w-3.5 h-3.5" />
          Call Rider
        </a>

        {onToggleStatus && (
          <button
            onClick={() => {
              nativeService.hapticSelection();
              onToggleStatus(rider);
            }}
            className="py-1.5 px-3 rounded-full text-[var(--text-main)] font-semibold text-xs bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] active:scale-98 transition-colors cursor-pointer"
          >
            {rider.status === 'ACTIVE' ? 'Set Offline' : 'Set Active'}
          </button>
        )}
      </div>
    </div>
  );
};

