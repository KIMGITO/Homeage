import React from 'react';
import { MapPin, CheckCircle2, Building, Compass } from 'lucide-react';

interface LocationStatsBadgeProps {
  stats: {
    total: number;
    active: number;
    cbd: number;
    outsideCbd: number;
  };
}

export const LocationStatsBadge: React.FC<LocationStatsBadgeProps> = ({ stats }) => {
  const badges = [
    {
      id: 'total',
      label: 'Total Locations',
      value: stats.total.toLocaleString(),
      icon: MapPin,
      bg: 'bg-slate-100 dark:bg-slate-800/80',
      text: 'text-slate-900 dark:text-slate-100',
      border: 'border-slate-200 dark:border-slate-700',
      iconColor: 'text-slate-600 dark:text-slate-400',
    },
    {
      id: 'active',
      label: 'Active',
      value: stats.active.toLocaleString(),
      icon: CheckCircle2,
      bg: 'bg-emerald-50 dark:bg-emerald-950/50',
      text: 'text-emerald-700 dark:text-emerald-300',
      border: 'border-emerald-200 dark:border-emerald-800/50',
      iconColor: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      id: 'cbd',
      label: 'CBD Locations',
      value: stats.cbd.toLocaleString(),
      icon: Building,
      bg: 'bg-indigo-50 dark:bg-indigo-950/50',
      text: 'text-indigo-700 dark:text-indigo-300',
      border: 'border-indigo-200 dark:border-indigo-800/50',
      iconColor: 'text-indigo-600 dark:text-indigo-400',
    },
    {
      id: 'outside',
      label: 'Outside CBD',
      value: stats.outsideCbd.toLocaleString(),
      icon: Compass,
      bg: 'bg-amber-50 dark:bg-amber-950/50',
      text: 'text-amber-800 dark:text-amber-300',
      border: 'border-amber-200 dark:border-amber-800/50',
      iconColor: 'text-amber-600 dark:text-amber-400',
    },
  ];

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar scroll-smooth">
      {badges.map((b) => {
        const Icon = b.icon;
        return (
          <div
            key={b.id}
            className={`min-w-[120px] flex-1 p-2.5 rounded-xl border ${b.border} ${b.bg} flex flex-col justify-between shrink-0 shadow-xs transition-transform active:scale-95`}
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[10px] font-bold tracking-tight text-[var(--text-muted)] line-clamp-1">
                {b.label}
              </span>
              <Icon className={`w-3.5 h-3.5 ${b.iconColor} shrink-0`} />
            </div>
            <p className={`text-base font-black ${b.text} tracking-tight mt-1 font-mono`}>
              {b.value}
            </p>
          </div>
        );
      })}
    </div>
  );
};
