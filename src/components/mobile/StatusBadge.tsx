import React from 'react';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  Truck,
  PackageCheck,
  RotateCcw,
  UserCheck,
  UserX,
  ShieldAlert,
} from 'lucide-react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  let label = status.replace(/_/g, ' ');
  let colorClasses = 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-main)]';
  let Icon = Clock;

  switch (status) {
    case 'NEW_REQUEST':
      label = 'New Request';
      colorClasses = 'bg-[var(--status-warning-bg)] text-[var(--status-warning-text)] border-[var(--status-warning-border)]';
      Icon = Clock;
      break;
    case 'READY_FOR_DISPATCH':
      label = 'Ready for Dispatch';
      colorClasses = 'bg-[var(--status-info-bg)] text-[var(--status-info-text)] border-[var(--status-info-border)]';
      Icon = PackageCheck;
      break;
    case 'ASSIGNED':
      label = 'Rider Assigned';
      colorClasses = 'bg-[var(--status-info-bg)] text-[var(--status-info-text)] border-[var(--status-info-border)]';
      Icon = UserCheck;
      break;
    case 'IN_PROGRESS':
      label = 'In Transit';
      colorClasses = 'bg-[var(--status-info-bg)] text-[var(--status-info-text)] border-[var(--status-info-border)]';
      Icon = Truck;
      break;
    case 'DELIVERED':
      label = 'Delivered';
      colorClasses = 'bg-[var(--status-success-bg)] text-[var(--status-success-text)] border-[var(--status-success-border)]';
      Icon = CheckCircle2;
      break;
    case 'FAILED':
      label = 'Delivery Failed';
      colorClasses = 'bg-[var(--status-danger-bg)] text-[var(--status-danger-text)] border-[var(--status-danger-border)]';
      Icon = AlertCircle;
      break;
    case 'RETURNED':
      label = 'Parcel Returned';
      colorClasses = 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-900/60';
      Icon = RotateCcw;
      break;
    case 'ACTIVE':
      label = 'Online & Ready';
      colorClasses = 'bg-[var(--status-success-bg)] text-[var(--status-success-text)] border-[var(--status-success-border)]';
      Icon = CheckCircle2;
      break;
    case 'OFFLINE':
      label = 'Offline';
      colorClasses = 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-main)]';
      Icon = UserX;
      break;
    case 'SUSPENDED':
      label = 'Suspended';
      colorClasses = 'bg-[var(--status-danger-bg)] text-[var(--status-danger-text)] border-[var(--status-danger-border)]';
      Icon = ShieldAlert;
      break;
  }

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 gap-1 font-bold',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-bold',
    lg: 'text-sm px-3 py-1.5 gap-2 font-bold',
  }[size];

  return (
    <span
      className={`inline-flex items-center rounded-full border ${colorClasses} ${sizeClasses} whitespace-nowrap shadow-2xs`}
    >
      <Icon className={size === 'sm' ? 'w-3 h-3' : size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
      <span>{label}</span>
    </span>
  );
};
