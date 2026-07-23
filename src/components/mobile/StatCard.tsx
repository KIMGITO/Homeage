import React from 'react';
import { MoneyDisplay } from './MoneyDisplay';

interface StatCardProps {
  title: string;
  value: string | number;
  isMoney?: boolean;
  subtext?: string;
  icon?: any;
  variant?: 'slate' | 'indigo' | 'emerald' | 'amber' | 'rose';
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  isMoney = false,
  subtext,
  icon: Icon,
  variant = 'slate',
  onClick,
}) => {
  const variantStyles = {
    slate: 'bg-[var(--bg-surface)] text-[var(--text-main)]',
    indigo: 'bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200',
    emerald: 'bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200',
    amber: 'bg-amber-50/80 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200',
    rose: 'bg-rose-50/80 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200',
  }[variant];

  const iconStyles = {
    slate: 'bg-[var(--bg-card)] text-[var(--text-main)]',
    indigo: 'bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400',
    emerald: 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400',
    amber: 'bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-400',
    rose: 'bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-400',
  }[variant];

  return (
    <div
      onClick={onClick}
      className={`p-3 rounded-2xl shadow-xs flex items-center justify-between gap-2.5 transition-all ${variantStyles} ${
        onClick ? 'active:scale-98 cursor-pointer' : ''
      }`}
    >
      <div className="flex-1 min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] truncate">
          {title}
        </p>
        <div className="text-lg font-bold tracking-tight leading-tight mt-0.5">
          {isMoney && typeof value === 'number' ? (
            <MoneyDisplay amount={value} size="md" />
          ) : (
            <span>{value}</span>
          )}
        </div>
        {subtext && <p className="text-[10px] text-[var(--text-muted)] mt-0.5 truncate font-medium">{subtext}</p>}
      </div>

      {Icon && (
        <div className={`w-8 h-8 rounded-full ${iconStyles} flex items-center justify-center shrink-0`}>
          <Icon className="w-4 h-4 stroke-[2]" />
        </div>
      )}
    </div>
  );
};

