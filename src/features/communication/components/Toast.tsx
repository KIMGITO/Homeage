import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { ToastNotification } from '../types/communication';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

interface ToastProps {
  toast: ToastNotification;
  onDismiss: (id: string) => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  useEffect(() => {
    if (toast.autoDismissMs && toast.autoDismissMs > 0) {
      const timer = setTimeout(() => {
        onDismiss(toast.id);
      }, toast.autoDismissMs);
      return () => clearTimeout(timer);
    }
  }, [toast, onDismiss]);

  const variantStyles = {
    success: {
      bg: 'bg-emerald-950/90 text-emerald-100 border-emerald-500/40',
      icon: CheckCircle2,
      iconColor: 'text-emerald-400',
    },
    error: {
      bg: 'bg-rose-950/90 text-rose-100 border-rose-500/40',
      icon: XCircle,
      iconColor: 'text-rose-400',
    },
    warning: {
      bg: 'bg-amber-950/90 text-amber-100 border-amber-500/40',
      icon: AlertTriangle,
      iconColor: 'text-amber-400',
    },
    info: {
      bg: 'bg-slate-900/90 text-slate-100 border-indigo-500/40 dark:bg-slate-950/90',
      icon: Info,
      iconColor: 'text-indigo-400',
    },
  };

  const style = variantStyles[toast.variant];
  const IconComponent = style.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -15, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      className={`w-full p-3.5 rounded-2xl shadow-2xl border backdrop-blur-xl flex items-start gap-3 relative overflow-hidden ${style.bg}`}
    >
      <div className="mt-0.5 shrink-0">
        <IconComponent className={`w-5 h-5 ${style.iconColor}`} />
      </div>

      <div className="flex-1 min-w-0 pr-6">
        <h4 className="text-xs font-bold tracking-tight line-clamp-1">{toast.title}</h4>
        <p className="text-[11px] font-normal leading-snug opacity-90 mt-0.5 line-clamp-2">
          {toast.message}
        </p>

        {toast.actionLabel && (
          <button
            onClick={() => {
              if (toast.onAction) toast.onAction();
              onDismiss(toast.id);
            }}
            className="mt-2 inline-flex items-center text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 transition-colors"
          >
            {toast.actionLabel}
          </button>
        )}
      </div>

      <button
        onClick={() => onDismiss(toast.id)}
        className="absolute top-2.5 right-2.5 p-1 rounded-lg hover:bg-white/10 text-white/70 hover:text-white transition-colors"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </motion.div>
  );
};
