import React from 'react';
import {
  Sparkles,
  PackageCheck,
  UserCheck,
  Truck,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Banknote,
  User,
  Clock,
  MessageSquare,
} from 'lucide-react';
import { DeliveryStatus } from '../../features/deliveries/types/delivery';
import { formatRelativeTime } from '../../utils/reference';

export interface TimelineEventProps {
  status: DeliveryStatus | string;
  timestamp: string;
  actor: string;
  notes?: string;
  isLatest?: boolean;
  isFirst?: boolean;
}

export const TimelineItem: React.FC<TimelineEventProps> = ({
  status,
  timestamp,
  actor,
  notes,
  isLatest = false,
  isFirst = false,
}) => {
  const getEventStyle = (st: string) => {
    switch (st) {
      case 'NEW_REQUEST':
        return {
          title: 'Delivery Requested',
          emoji: '🟢',
          icon: Sparkles,
          bgColor: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500',
          dotColor: 'bg-emerald-500',
          lineColor: 'border-emerald-300 dark:border-emerald-800',
        };
      case 'READY_FOR_DISPATCH':
        return {
          title: 'Dispatcher Accepted',
          emoji: '📦',
          icon: PackageCheck,
          bgColor: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500',
          dotColor: 'bg-blue-500',
          lineColor: 'border-blue-300 dark:border-blue-800',
        };
      case 'ASSIGNED':
        return {
          title: 'Rider Assigned',
          emoji: '🚴',
          icon: UserCheck,
          bgColor: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500',
          dotColor: 'bg-indigo-500',
          lineColor: 'border-indigo-300 dark:border-indigo-800',
        };
      case 'IN_PROGRESS':
        return {
          title: 'Out for Delivery',
          emoji: '🚚',
          icon: Truck,
          bgColor: 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500',
          dotColor: 'bg-purple-500',
          lineColor: 'border-purple-300 dark:border-purple-800',
        };
      case 'DELIVERED':
        return {
          title: 'Delivered',
          emoji: '✅',
          icon: CheckCircle2,
          bgColor: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500',
          dotColor: 'bg-emerald-500',
          lineColor: 'border-emerald-500',
        };
      case 'FAILED':
        return {
          title: 'Delivery Failed',
          emoji: '❌',
          icon: XCircle,
          bgColor: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500',
          dotColor: 'bg-rose-500',
          lineColor: 'border-rose-300 dark:border-rose-800',
        };
      case 'RETURNED':
        return {
          title: 'Returned to Hub',
          emoji: '🔄',
          icon: RotateCcw,
          bgColor: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500',
          dotColor: 'bg-amber-500',
          lineColor: 'border-amber-300 dark:border-amber-800',
        };
      default:
        return {
          title: st.replace(/_/g, ' '),
          emoji: '📌',
          icon: Sparkles,
          bgColor: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-400',
          dotColor: 'bg-slate-400',
          lineColor: 'border-slate-300 dark:border-slate-700',
        };
    }
  };

  const style = getEventStyle(status);
  const IconComp = style.icon;

  const dateObj = new Date(timestamp);
  const formattedDateStr = isNaN(dateObj.getTime())
    ? timestamp
    : dateObj.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
      }) +
      ' • ' +
      dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const relativeTime = formatRelativeTime(timestamp);

  return (
    <div className="relative pl-7 pb-6 last:pb-0 group">
      {/* Vertical Timeline Connecting Line */}
      <div
        className={`absolute left-[13px] top-6 bottom-0 w-0.5 border-l-2 border-dashed ${
          isLatest ? 'border-amber-500 dark:border-amber-400' : 'border-slate-200 dark:border-slate-800'
        } group-last:hidden`}
      />

      {/* Node Bullet / Icon */}
      <div
        className={`absolute left-0 top-0.5 w-7 h-7 rounded-full flex items-center justify-center border-2 ${
          style.bgColor
        } ${isLatest ? 'ring-4 ring-amber-500/20 scale-110 shadow-xs' : ''}`}
      >
        <span className="text-xs leading-none">{style.emoji}</span>
      </div>

      {/* Compact Event Card */}
      <div
        className={`p-3 rounded-2xl transition-all ${
          isLatest
            ? 'bg-amber-500/5 dark:bg-amber-500/10 border border-amber-300/60 dark:border-amber-800/60 shadow-xs'
            : 'bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <h5 className="font-extrabold text-xs text-slate-900 dark:text-slate-100 truncate">
              {style.title}
            </h5>
            {isLatest && (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-amber-500 text-slate-950">
                Current
              </span>
            )}
          </div>
          <span className="text-[10px] font-medium text-slate-600 dark:text-slate-300 shrink-0 flex items-center gap-1">
            <Clock className="w-3 h-3 text-slate-500 dark:text-slate-400" />
            {formattedDateStr}
          </span>
        </div>

        {/* Actor and Relative time */}
        <div className="flex items-center justify-between gap-2 mt-1 text-[11px] text-slate-700 dark:text-slate-300">
          <span className="flex items-center gap-1 font-semibold">
            <User className="w-3 h-3 text-slate-500 dark:text-slate-400" />
            <span>{actor}</span>
          </span>
          <span className="text-[10px] text-slate-500 font-mono">{relativeTime}</span>
        </div>

        {/* Optional Notes */}
        {notes && (
          <div className="mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-800/60 text-xs text-slate-800 dark:text-slate-200 flex items-start gap-1.5 font-sans">
            <MessageSquare className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <p className="leading-snug">{notes}</p>
          </div>
        )}
      </div>
    </div>
  );
};
