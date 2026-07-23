import React, { useState, useEffect } from 'react';
import { AppSearchInput } from '../../../components/inputs';

interface LocationSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const LocationSearchBar: React.FC<LocationSearchBarProps> = ({
  value,
  onChange,
  placeholder = 'Search by Location Name...',
}) => {
  const [term, setTerm] = useState(value);

  useEffect(() => {
    setTerm(value);
  }, [value]);

  // Debounced search handler
  useEffect(() => {
    const timer = setTimeout(() => {
      if (term !== value) {
        onChange(term);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [term, value, onChange]);

  return (
    <AppSearchInput
      value={term}
      onChange={(e) => setTerm(e.target.value)}
      placeholder={placeholder}
      onClear={() => {
        setTerm('');
        onChange('');
      }}
      variant="filled"
    />
  );
};

