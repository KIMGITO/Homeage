import React from 'react';
import { LocationSortBy } from '../types/location';
import { AppSelect } from '../../../components/common/AppSelect';
import { ArrowUpDown } from 'lucide-react';

interface LocationSortMenuProps {
  value: LocationSortBy;
  onChange: (sort: LocationSortBy) => void;
}

export const LocationSortMenu: React.FC<LocationSortMenuProps> = ({ value, onChange }) => {
  const options: { id: LocationSortBy; label: string }[] = [
    { id: 'name_asc', label: 'Alphabetical (A-Z)' },
    { id: 'name_desc', label: 'Alphabetical (Z-A)' },
    { id: 'price_asc', label: 'Lowest Price' },
    { id: 'price_desc', label: 'Highest Price' },
    { id: 'newest', label: 'Newest First' },
    { id: 'oldest', label: 'Oldest First' },
  ];

  return (
    <div className="w-48 sm:w-56">
      <AppSelect
        options={options.map((opt) => ({ value: opt.id, label: opt.label, icon: ArrowUpDown }))}
        value={value}
        onChange={(val) => onChange(val as LocationSortBy)}
        isSearchable={false}
      />
    </div>
  );
};
