import React from 'react';
import { AppNotification } from '../types/communication';
import { Package, Truck, Wallet, Award, MessageSquare, AlertTriangle, Bell, CheckCircle2, Archive, Trash2 } from 'lucide-react';
import { AppSwipeable } from '../../../components/common/AppSwipeable';

interface NotificationCardProps {
  notification: AppNotification;
  onMarkRead: (id: string) => void;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
}

export const NotificationCard: React.FC<NotificationCardProps> = ({
  notification,
  onMarkRead,
  onArchive,
  onDelete,
}) => {
  const isUnread = !notification.readAt;

  const typeConfig: Record<string, { icon: any; color: string; bg: string }> = {
    NEW_DELIVERY: { icon: Package, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    DELIVERY_ASSIGNED: { icon: Truck, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
    DELIVERY_COMPLETED: { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    DELIVERY_FAILED: { icon: AlertTriangle, color: 'text-rose-500', bg: 'bg-rose-500/10' },
    WALLET_UPDATED: { icon: Wallet, color: 'text-cyan-500', bg: 'bg-cyan-500/10' },
    BONUS_AWARDED: { icon: Award, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
    MESSAGE_RECEIVED: { icon: MessageSquare, color: 'text-sky-500', bg: 'bg-sky-500/10' },
    SYSTEM_ALERT: { icon: AlertTriangle, color: 'text-rose-500', bg: 'bg-rose-500/10' },
    ANNOUNCEMENT: { icon: Bell, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  };

  const config = typeConfig[notification.type] || { icon: Bell, color: 'text-indigo-500', bg: 'bg-indigo-500/10' };
  const IconComponent = config.icon;

  const timeFormatted = new Date(notification.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <AppSwipeable
      onDelete={() => onDelete(notification.id)}
      onArchive={() => onArchive(notification.id)}
      className="my-1"
    >
      <div
        className={`p-3.5 rounded-2xl border transition-all ${
          isUnread
            ? 'bg-[var(--bg-card)] border-[var(--brand-primary)]/40 shadow-xs'
            : 'bg-[var(--bg-surface)] border-[var(--border-main)] opacity-80'
        }`}
      >
        <div className="flex items-start gap-3">
          <div className={`w-9 h-9 rounded-xl ${config.bg} ${config.color} flex items-center justify-center shrink-0`}>
            <IconComponent className="w-4.5 h-4.5 stroke-[2.2]" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-[var(--text-main)] truncate">{notification.title}</h4>
              <span className="text-[10px] text-[var(--text-muted)] font-mono">{timeFormatted}</span>
            </div>

            <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-snug line-clamp-2">
              {notification.body}
            </p>

            <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-[var(--border-main)]/60">
              {notification.deepLink ? (
                <a
                  href={notification.deepLink}
                  className="text-[10px] font-extrabold text-[var(--brand-primary)] hover:underline uppercase tracking-wider"
                >
                  View Details →
                </a>
              ) : (
                <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-mono">
                  {notification.type.replace('_', ' ')}
                </span>
              )}

              <div className="flex items-center gap-1.5">
                {isUnread && (
                  <button
                    onClick={() => onMarkRead(notification.id)}
                    className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-500 text-[10px] font-bold hover:bg-indigo-500/20 transition-colors"
                  >
                    Mark Read
                  </button>
                )}
                <button
                  onClick={() => onArchive(notification.id)}
                  title="Archive"
                  className="p-1 rounded hover:bg-[var(--bg-card-hover)] text-[var(--text-muted)] transition-colors"
                >
                  <Archive className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDelete(notification.id)}
                  title="Delete"
                  className="p-1 rounded hover:bg-rose-500/10 text-rose-500 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppSwipeable>
  );
};

