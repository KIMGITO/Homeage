import React from 'react';
import { CheckCircle2, AlertTriangle, Tag } from 'lucide-react';

interface LocationPriceBadgeProps {
  standardPrice: number;
  finalPrice?: number;
  isNegotiated?: boolean;
  status?: 'AWAITING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'ADJUSTED';
}

export const LocationPriceBadge: React.FC<LocationPriceBadgeProps> = ({
  standardPrice,
  finalPrice,
  isNegotiated,
  status = 'AWAITING_APPROVAL',
}) => {
  const currentPrice = finalPrice !== undefined ? finalPrice : standardPrice;

  if (isNegotiated && finalPrice !== standardPrice) {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 font-extrabold text-xs">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        <span>KES {currentPrice}</span>
        <span className="text-[9px] uppercase tracking-wider font-bold opacity-80">(Negotiated)</span>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-extrabold text-xs">
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
      <span>KES {standardPrice}</span>
      <span className="text-[9px] uppercase tracking-wider font-bold opacity-80">(Standard)</span>
    </div>
  );
};
