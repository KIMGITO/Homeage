import React from 'react';
import { DeliveryLocation } from '../types/location';
import { LocationRow } from './LocationRow';

interface LocationTableProps {
  locations: DeliveryLocation[];
  onEdit: (location: DeliveryLocation) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string, currentStatus: boolean) => void;
}

export const LocationTable: React.FC<LocationTableProps> = ({
  locations,
  onEdit,
  onDelete,
  onToggleStatus,
}) => {
  return (
    <div className="w-full bg-[var(--bg-surface)] rounded-2xl p-1 divide-y divide-slate-100 dark:divide-slate-800/60 overflow-hidden">
      {locations.map((loc) => (
        <LocationRow
          key={loc.id}
          location={loc}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleStatus={onToggleStatus}
        />
      ))}
    </div>
  );
};

