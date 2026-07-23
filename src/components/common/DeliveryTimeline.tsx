import React from 'react';
import { TimelineItem } from './TimelineItem';
import { DeliveryHistoryItem, DeliveryStatus } from '../../features/deliveries/types/delivery';
import { Clock, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface DeliveryTimelineProps {
  history: DeliveryHistoryItem[];
  currentStatus?: DeliveryStatus;
  className?: string;
}

export const DeliveryTimeline: React.FC<DeliveryTimelineProps> = ({
  history = [],
  currentStatus,
  className = '',
}) => {
  if (!history || history.length === 0) {
    return (
      <div className="p-4 text-center text-xs text-slate-500 font-medium bg-slate-50 dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
        No progress events logged yet.
      </div>
    );
  }

  // Sort history chronologically or keep order (history items usually added in sequence)
  const sortedHistory = [...history].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  const lastIndex = sortedHistory.length - 1;

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center justify-between pb-1">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-extrabold text-xs text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Delivery Activity Journey
            </h4>
            <p className="text-[10px] text-slate-600 dark:text-slate-300">
              {sortedHistory.length} status milestone{sortedHistory.length > 1 ? 's' : ''} recorded
            </p>
          </div>
        </div>

        {currentStatus === 'DELIVERED' && (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Completed
          </span>
        )}
      </div>

      <div className="space-y-0 relative py-1 max-h-[380px] overflow-y-auto pr-1 scrollbar-thin">
        {sortedHistory.map((item, idx) => {
          const isLatest = idx === lastIndex;
          const isFirst = idx === 0;

          return (
            <TimelineItem
              key={`${item.timestamp}-${idx}`}
              status={item.status}
              timestamp={item.timestamp}
              actor={item.actor}
              notes={item.notes}
              isLatest={isLatest}
              isFirst={isFirst}
            />
          );
        })}
      </div>
    </div>
  );
};
