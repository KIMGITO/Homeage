import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const handleToast = (e: Event) => {
      const customEvent = e as CustomEvent<{ text: string }>;
      if (customEvent.detail && customEvent.detail.text) {
        setToastMessage(customEvent.detail.text);
        setTimeout(() => {
          setToastMessage(null);
        }, 2500);
      }
    };

    window.addEventListener('app:toast', handleToast);
    return () => window.removeEventListener('app:toast', handleToast);
  }, []);

  return (
    <AnimatePresence>
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 max-w-xs w-[90%] px-4 py-3 rounded-2xl bg-[var(--bg-popover)] text-[var(--text-main)] shadow-xl border border-[var(--border-main)] backdrop-blur-md flex items-center gap-2.5 pointer-events-none"
        >
          <CheckCircle2 className="w-4.5 h-4.5 text-[var(--status-success-text)] shrink-0" />
          <span className="text-xs font-bold leading-tight line-clamp-2">{toastMessage}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
