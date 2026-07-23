import React from 'react';
import { MapPinOff } from 'lucide-react';

interface EmptyLocationsProps {
  searchQuery?: string;
  onClearSearch?: () => void;
  onAddLocation?: () => void;
}

export const EmptyLocations: React.FC<EmptyLocationsProps> = ({
  searchQuery,
  onClearSearch,
  onAddLocation,
}) => {
  return (
    <div className="py-12 px-4 text-center space-y-3 bg-[var(--bg-card)] rounded-2xl border border-dashed border-[var(--border-main)] my-2">
      <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-[var(--text-muted)] flex items-center justify-center mx-auto">
        <MapPinOff className="w-6 h-6 stroke-[1.8]" />
      </div>
      <div>
        <h4 className="text-sm font-extrabold text-[var(--text-main)]">No Locations Found</h4>
        <p className="text-xs text-[var(--text-muted)] mt-1 max-w-xs mx-auto">
          {searchQuery
            ? `No delivery locations match "${searchQuery}". Try a different keyword.`
            : 'There are no locations recorded in the database.'}
        </p>
      </div>
      <div className="flex items-center justify-center gap-2 pt-1">
        {searchQuery && onClearSearch && (
          <button
            onClick={onClearSearch}
            className="px-3 py-1.5 rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] text-xs font-bold text-[var(--text-main)] hover:bg-[var(--bg-card-hover)] transition cursor-pointer"
          >
            Clear Search Filter
          </button>
        )}
        {onAddLocation && (
          <button
            onClick={onAddLocation}
            className="px-3.5 py-1.5 rounded-xl bg-lime-400 text-slate-950 text-xs font-black hover:bg-lime-300 transition cursor-pointer"
          >
            Add New Location
          </button>
        )}
      </div>
    </div>
  );
};
