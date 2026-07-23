import React from 'react';

interface MoneyDisplayProps {
  amount: number;
  currency?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'neutral' | 'success' | 'warning' | 'danger';
  className?: string;
}

export const MoneyDisplay: React.FC<MoneyDisplayProps> = ({
  amount,
  currency = 'KES',
  size = 'md',
  variant = 'neutral',
  className = '',
}) => {
  const formatted = new Intl.NumberFormat('en-KE').format(amount);

  const sizeClasses = {
    sm: 'text-xs font-semibold',
    md: 'text-sm font-bold',
    lg: 'text-lg font-extrabold',
    xl: 'text-2xl font-black tracking-tight',
  }[size];

  const variantClasses = {
    neutral: 'text-[var(--text-main)]',
    success: 'text-[var(--status-success-text)]',
    warning: 'text-[var(--status-warning-text)]',
    danger: 'text-[var(--status-danger-text)]',
  }[variant];

  return (
    <span className={`inline-flex items-baseline gap-1 ${sizeClasses} ${variantClasses} ${className}`}>
      <span className="text-[0.7em] font-bold text-[var(--text-muted)]">{currency}</span>
      <span>{formatted}</span>
    </span>
  );
};
