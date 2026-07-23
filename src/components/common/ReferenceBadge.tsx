import React, { useState } from 'react';
import { Copy, Check, Hash, ShieldCheck } from 'lucide-react';
import { formatReference, ModulePrefix } from '../../utils/reference';

interface ReferenceBadgeProps {
  referenceNo?: string;
  rawId?: string;
  prefix?: ModulePrefix;
  createdAt?: string | Date;
  size?: 'sm' | 'md' | 'lg';
  showCopy?: boolean;
  className?: string;
}

export const ReferenceBadge: React.FC<ReferenceBadgeProps> = ({
  referenceNo,
  rawId,
  prefix = 'DLV',
  createdAt,
  size = 'md',
  showCopy = true,
  className = '',
}) => {
  const [copied, setCopied] = useState(false);

  const displayRef = referenceNo || formatReference(prefix, rawId, createdAt);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(displayRef);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 gap-1 font-mono font-bold',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-mono font-bold',
    lg: 'text-sm px-3 py-1.5 gap-2 font-mono font-extrabold',
  }[size];

  return (
    <span
      className={`inline-flex items-center rounded-lg bg-slate-100 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700/80 shadow-2xs select-none transition-all ${sizeClasses} ${className}`}
    >
      <Hash className="w-3 h-3 text-amber-500 shrink-0" />
      <span className="tracking-tight">{displayRef}</span>
      {showCopy && (
        <button
          onClick={handleCopy}
          title="Copy reference number"
          className="ml-0.5 p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition"
        >
          {copied ? (
            <Check className="w-3 h-3 text-emerald-500" />
          ) : (
            <Copy className="w-3 h-3" />
          )}
        </button>
      )}
    </span>
  );
};
