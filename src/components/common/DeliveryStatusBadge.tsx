import React from 'react';
import {
  Sparkles,
  PackageCheck,
  UserCheck,
  Truck,
  CheckCircle2,
  XCircle,
  RotateCcw,
} from 'lucide-react';
import { DeliveryStatus } from '../../features/deliveries/types/delivery';

interface DeliveryStatusBadgeProps {
  status: DeliveryStatus;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const DeliveryStatusBadge: React.FC<DeliveryStatusBadgeProps> = ({
  status,
  size = 'md',
  showIcon = true,
}) => {
  const config = {
    NEW_REQUEST: {
      label: 'Delivery Requested',
      color:
        'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-800',
      icon: Sparkles,
    },
    READY_FOR_DISPATCH: {
      label: 'Dispatcher Accepted',
      color:
        'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-300 dark:border-blue-800',
      icon: PackageCheck,
    },
    ASSIGNED: {
      label: 'Rider Assigned',
      color:
        'bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-300 dark:border-indigo-800',
      icon: UserCheck,
    },
    IN_PROGRESS: {
      label: 'Out for Delivery',
      color:
        'bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-300 dark:border-purple-800',
      icon: Truck,
    },
    DELIVERED: {
      label: 'Delivered',
      color:
        'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800',
      icon: CheckCircle2,
    },
    FAILED: {
      label: 'Delivery Failed',
      color:
        'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-300 dark:border-rose-800',
      icon: XCircle,
    },
    RETURNED: {
      label: 'Returned to Shop',
      color:
        'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700',
      icon: RotateCcw,
    },
  }[status] || {
    label: status.replace(/_/g, ' '),
    color: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: Sparkles,
  };

  const IconComponent = config.icon;

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[10px] font-bold gap-1 rounded-md border',
    md: 'px-2.5 py-1 text-xs font-bold gap-1.5 rounded-lg border',
    lg: 'px-3.5 py-1.5 text-sm font-black gap-2 rounded-xl border-2',
  }[size];

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
    lg: 'w-4 h-4',
  }[size];

  return (
    <span
      className={`inline-flex items-center font-sans tracking-tight shrink-0 select-none ${config.color} ${sizeClasses}`}
    >
      {showIcon && <IconComponent className={`${iconSizes} shrink-0`} />}
      <span>{config.label}</span>
    </span>
  );
};
