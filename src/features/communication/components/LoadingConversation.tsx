import React from 'react';

export const LoadingConversation: React.FC = () => {
  return (
    <div className="p-4 space-y-3 animate-pulse">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="flex items-center gap-3 p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/50">
          <div className="w-10 h-10 rounded-2xl bg-slate-200 dark:bg-slate-700 shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="w-2/3 h-3 rounded bg-slate-200 dark:bg-slate-700" />
            <div className="w-full h-2.5 rounded bg-slate-200 dark:bg-slate-700" />
          </div>
        </div>
      ))}
    </div>
  );
};
