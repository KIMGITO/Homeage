import React from 'react';
import { Bell } from 'lucide-react';
import { NotificationBadge } from './NotificationBadge';
import { nativeService } from '../../../services/nativeService';

interface NotificationBellProps {
  unreadCount: number;
  onClick: () => void;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({ unreadCount, onClick }) => {
  return (
    <button
      onClick={() => {
        nativeService.hapticImpact('light');
        onClick();
      }}
      className="relative p-2 rounded-full bg-[var(--bg-card)] border border-[var(--border-main)] text-[var(--text-main)] hover:bg-[var(--bg-card-hover)] active:scale-95 transition-all shadow-xs"
      aria-label="Open Notifications"
    >
      <Bell className="w-4.5 h-4.5 text-[var(--text-main)]" />
      <NotificationBadge count={unreadCount} />
    </button>
  );
};
