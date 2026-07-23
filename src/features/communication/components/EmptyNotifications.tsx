import React from 'react';
import { BellOff } from 'lucide-react';

interface EmptyNotificationsProps {
  message?: string;
}

export const EmptyNotifications: React.FC<EmptyNotificationsProps> = ({
  message = 'No notifications to display right now.',
}) => {
  return (
    <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
      <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800/60 text-slate-400 flex items-center justify-center mb-3">
        <BellOff className="w-6 h-6 stroke-[1.8]" />
      </div>
      <h4 className="text-xs font-bold text-[var(--text-main)]">All caught up!</h4>
      <p className="text-[11px] text-[var(--text-muted)] mt-1 max-w-xs">{message}</p>
    </div>
  );
};
