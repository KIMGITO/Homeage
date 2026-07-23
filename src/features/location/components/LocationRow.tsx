import React from 'react';
import { DeliveryLocation } from '../types/location';
import { Edit2, Trash2, Power, MapPin } from 'lucide-react';
import { AppSwipeable } from '../../../components/common/AppSwipeable';

interface LocationRowProps {
  location: DeliveryLocation;
  onEdit: (location: DeliveryLocation) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string, currentStatus: boolean) => void;
}

export const LocationRow: React.FC<LocationRowProps> = ({
  location,
  onEdit,
  onDelete,
  onToggleStatus,
}) => {
  const name = location.location_name || location.name || 'Unnamed Location';
  const price = location.price ?? location.standardPrice ?? 0;
  const isActive = Boolean(location.is_active ?? location.isActive);

  return (
    <AppSwipeable
      onDelete={() => onDelete(location.id)}
      className="my-0.5"
    >
      <div
        className={`px-3 py-2.5 flex items-center justify-between gap-2 text-xs transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40 ${
          !isActive ? 'opacity-50' : ''
        }`}
      >
        {/* Location info */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-7 h-7 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <MapPin className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-[var(--text-main)] truncate text-xs">
              {name}
            </p>
            <p className="text-[10px] text-[var(--text-muted)] font-medium font-mono">
              KES {price.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onToggleStatus(location.id, !isActive)}
            title={isActive ? 'Deactivate Location' : 'Activate Location'}
            className={`p-1.5 rounded-full transition cursor-pointer ${
              isActive
                ? 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10'
                : 'text-slate-400 hover:bg-slate-500/10'
            }`}
          >
            <Power className="w-4 h-4" />
          </button>

          <button
            onClick={() => onEdit(location)}
            title="Edit Location"
            className="p-1.5 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <Edit2 className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              if (confirm(`Delete location "${name}"?`)) {
                onDelete(location.id);
              }
            }}
            title="Delete Location"
            className="p-1.5 rounded-full text-rose-500 hover:bg-rose-500/10 transition cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </AppSwipeable>
  );
};


