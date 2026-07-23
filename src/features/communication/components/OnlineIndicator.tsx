import React from 'react';
import { UserPresenceStatus } from '../types/communication';

interface OnlineIndicatorProps {
  status: UserPresenceStatus;
  size?: 'sm' | 'md' | 'lg';
}

export const OnlineIndicator: React.FC<OnlineIndicatorProps> = ({ status, size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-3.5 h-3.5',
  };

  const statusColors = {
    ONLINE: 'bg-emerald-500 ring-emerald-400/30',
    AWAY: 'bg-amber-500 ring-amber-400/30',
    BUSY: 'bg-rose-500 ring-rose-400/30',
    OFFLINE: 'bg-slate-400 ring-slate-300/30 dark:bg-slate-600',
  };

  return (
    <span
      className={`inline-block rounded-full ring-2 ring-white dark:ring-slate-900 ${sizeClasses[size]} ${statusColors[status]}`}
      title={`Status: ${status}`}
    />
  );
};
