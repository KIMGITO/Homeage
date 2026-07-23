import React, { useMemo } from 'react';
import { CustomSelect, CustomSelectOption } from '../../../components/common/CustomSelect';
import { useLocationStore } from '../stores/locationStore';
import { DeliveryLocation } from '../types/location';
import { MapPin } from 'lucide-react';

interface LocationSelectorProps {
  value?: string;
  onChange: (locationId: string, location?: DeliveryLocation) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
}

export const LocationSelector: React.FC<LocationSelectorProps> = ({
  value,
  onChange,
  label = 'Select Serviceable Delivery Location',
  placeholder = 'Choose a registered location...',
  disabled = false,
}) => {
  const { locations } = useLocationStore();

  const options: CustomSelectOption<string>[] = useMemo(() => {
    return locations.map((loc) => {
      const name = loc.location_name || loc.name || 'Unnamed Location';
      const price = loc.price ?? loc.standardPrice ?? 0;
      const isCbd = Boolean(loc.is_cbd ?? loc.isCbd);
      const isActive = Boolean(loc.is_active ?? loc.isActive);

      return {
        value: loc.id,
        label: name,
        description: isCbd ? 'Nairobi CBD Core' : 'Nairobi Metro',
        secondaryInfo: `KES ${price}`,
        group: isCbd ? 'CBD Locations' : 'Outside CBD',
        badge: {
          text: isCbd ? 'CBD' : 'OUTSIDE CBD',
          variant: isCbd ? 'info' : 'slate',
        },
        icon: MapPin,
        disabled: !isActive,
      };
    });
  }, [locations]);

  return (
    <CustomSelect<string>
      options={options}
      value={value}
      onChange={(selectedId) => {
        const found = locations.find((l) => l.id === selectedId);
        onChange(selectedId, found);
      }}
      label={label}
      placeholder={placeholder}
      isSearchable={true}
      disabled={disabled}
    />
  );
};
