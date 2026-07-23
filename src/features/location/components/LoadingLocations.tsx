import React from 'react';

export const LoadingLocations: React.FC = () => {
  return (
    <div className="space-y-2 py-2">
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="h-9 w-full bg-slate-200/50 dark:bg-slate-800/50 rounded-lg animate-pulse"
        />
      ))}
    </div>
  );
};
