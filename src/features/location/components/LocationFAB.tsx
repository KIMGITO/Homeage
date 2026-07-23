import React from 'react';
import { Plus } from 'lucide-react';
import { nativeService } from '../../../services/nativeService';

interface LocationFABProps {
  onClick: () => void;
}

export const LocationFAB: React.FC<LocationFABProps> = ({ onClick }) => {
  const handleClick = () => {
    nativeService.hapticImpact('medium');
    onClick();
  };

  return (
    <button
      onClick={handleClick}
      aria-label="Add Location"
      title="Add Location"
      className="fixed bottom-20 right-4 z-40 w-12 h-12 rounded-full bg-lime-400 dark:bg-lime-400 text-slate-950 flex items-center justify-center shadow-lg shadow-lime-400/30 hover:scale-105 active:scale-95 transition-all cursor-pointer border border-lime-300"
    >
      <Plus className="w-6 h-6 stroke-[3]" />
    </button>
  );
};
