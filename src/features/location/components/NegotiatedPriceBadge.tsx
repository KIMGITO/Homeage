import React from 'react';
import { NegotiationStatus } from '../types/location';
import { AlertTriangle, CheckCircle2, XCircle, Clock } from 'lucide-react';

interface NegotiatedPriceBadgeProps {
  status: NegotiationStatus;
  suggestedPrice: number;
  finalPrice: number;
}

export const NegotiatedPriceBadge: React.FC<NegotiatedPriceBadgeProps> = ({
  status,
  suggestedPrice,
  finalPrice,
}) => {
  const configs = {
    AWAITING_APPROVAL: {
      bg: 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400',
      icon: Clock,
      label: 'Awaiting Approval',
    },
    APPROVED: {
      bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400',
      icon: CheckCircle2,
      label: 'Negotiation Approved',
    },
    REJECTED: {
      bg: 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400',
      icon: XCircle,
      label: 'Negotiation Rejected',
    },
    ADJUSTED: {
      bg: 'bg-indigo-500/10 border-indigo-500/30 text-indigo-600 dark:text-indigo-400',
      icon: AlertTriangle,
      label: 'Price Adjusted',
    },
  };

  const config = configs[status] || configs.AWAITING_APPROVAL;
  const IconComponent = config.icon;

  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-[10px] font-extrabold ${config.bg}`}>
      <IconComponent className="w-3.5 h-3.5 shrink-0" />
      <span>{config.label}</span>
      <span className="font-mono">
        (KES {finalPrice} vs KES {suggestedPrice})
      </span>
    </div>
  );
};
