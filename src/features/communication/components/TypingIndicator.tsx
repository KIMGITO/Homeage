import React from 'react';
import { motion } from 'motion/react';

interface TypingIndicatorProps {
  typingUsers?: string[];
}

export const TypingIndicator: React.FC<TypingIndicatorProps> = ({ typingUsers = [] }) => {
  return (
    <div className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800/80 w-max text-slate-500 shadow-xs">
      <span className="text-[10px] font-bold text-[var(--text-muted)]">
        {typingUsers.length > 0 ? `${typingUsers.join(', ')} is typing` : 'Typing'}
      </span>
      <div className="flex items-center gap-1">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-[var(--brand-primary)]"
            animate={{ scale: [1, 1.4, 1], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
          />
        ))}
      </div>
    </div>
  );
};
