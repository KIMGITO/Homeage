import React, { useState, useRef, useEffect, useMemo } from 'react';
import { MapPin, Building, Sparkles } from 'lucide-react';
import { DeliveryLocation } from '../types/location';
import { LocationService } from '../services/LocationService';
import { AppInput } from '../../../components/inputs';

interface LocationSearchProps {
  value: string;
  onChange: (locationName: string, selectedLocation?: DeliveryLocation) => void;
  onSelectLocation?: (location: DeliveryLocation) => void;
  placeholder?: string;
  required?: boolean;
}

export const LocationSearch: React.FC<LocationSearchProps> = ({
  value,
  onChange,
  onSelectLocation,
  placeholder = 'Type destination (e.g. Westlands, Karen, Kilimani...)',
  required = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Live matching locations
  const suggestions = useMemo(() => {
    if (!value || !value.trim()) return [];
    return LocationService.searchLocations(value).slice(0, 8);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (location: DeliveryLocation) => {
    const locName = location.location_name || location.name || '';
    onChange(locName, location);
    if (onSelectLocation) onSelectLocation(location);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = suggestions[highlightedIndex];
      if (target) {
        handleSelect(target);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div className="relative w-full text-left" ref={containerRef}>
      <AppInput
        ref={inputRef}
        type="text"
        required={required}
        placeholder={placeholder}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setIsOpen(true);
          setHighlightedIndex(0);
        }}
        onFocus={() => {
          if (value.trim()) setIsOpen(true);
        }}
        onKeyDown={handleKeyDown}
        prefixIcon={<MapPin className="w-4 h-4 text-[var(--brand-primary)]" />}
        showClearButton={true}
        onClear={() => {
          onChange('');
          setIsOpen(false);
          inputRef.current?.focus();
        }}
        variant="outlined"
      />

      {/* Auto-suggest dropdown sheet */}
      {isOpen && suggestions.length > 0 && (
        <div className="absolute z-50 left-0 right-0 mt-1.5 p-2 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-main)] shadow-2xl backdrop-blur-2xl max-h-72 overflow-y-auto space-y-1">
          <div className="px-2.5 py-1 flex items-center justify-between text-[9px] font-extrabold uppercase tracking-wider text-[var(--text-muted)] border-b border-[var(--border-main)]/60">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[var(--brand-primary)]" />
              Smart Matching Locations ({suggestions.length})
            </span>
            <span>Auto-Fills Price</span>
          </div>

          {suggestions.map((loc, idx) => {
            const isHighlighted = idx === highlightedIndex;
            return (
              <div
                key={loc.id}
                onMouseEnter={() => setHighlightedIndex(idx)}
                onClick={() => handleSelect(loc)}
                className={`p-2.5 rounded-xl cursor-pointer transition-all flex items-center justify-between gap-3 ${
                  isHighlighted
                    ? 'bg-[var(--brand-primary)]/15 border border-[var(--brand-primary)]/30'
                    : 'hover:bg-[var(--bg-card-hover)] border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
                    <Building className="w-4 h-4" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[var(--text-main)] truncate">
                        {loc.location_name || loc.name || 'Unnamed Location'}
                      </span>
                      {loc.region && (
                        <span className="px-1.5 py-0.5 rounded-md bg-slate-200 dark:bg-slate-800 text-[9px] font-mono font-bold text-[var(--text-muted)]">
                          {loc.region}
                        </span>
                      )}
                    </div>

                    <p className="text-[10px] text-[var(--text-muted)] truncate mt-0.5">
                      {loc.landmark ? `📍 Near ${loc.landmark}` : loc.area || ''}
                      {loc.aliases && loc.aliases.length > 0 ? ` • Aliases: ${loc.aliases.slice(0, 2).join(', ')}` : ''}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 block font-mono">
                    KES {(loc.price ?? loc.standardPrice ?? 0).toLocaleString()}
                  </span>
                  <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">
                    {(loc.is_cbd ?? loc.isCbd) ? 'CBD Zone' : 'Outside CBD'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
