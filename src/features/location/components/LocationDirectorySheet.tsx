import React, { useState, useMemo } from 'react';
import { BottomSheet } from '../../../components/mobile/BottomSheet';
import { AppSelect } from '../../../components/common/AppSelect';
import { useLocationStore } from '../stores/locationStore';
import { DeliveryLocation } from '../types/location';
import {
  MapPin,
  Search,
  ArrowUpDown,
  Filter,
  X,
  Info,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';

interface LocationDirectorySheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export type LocationSortOption = 'name_asc' | 'name_desc' | 'price_asc' | 'price_desc';
export type CbdFilterOption = 'ALL' | 'CBD_ONLY' | 'OUTSIDE_CBD';

export const LocationDirectorySheet: React.FC<LocationDirectorySheetProps> = ({
  isOpen,
  onClose,
}) => {
  const { locations } = useLocationStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<LocationSortOption>('name_asc');
  const [cbdFilter, setCbdFilter] = useState<CbdFilterOption>('ALL');

  const [selectedLocation, setSelectedLocation] = useState<DeliveryLocation | null>(null);

  // Active locations only for directory
  const activeLocations = useMemo(() => {
    return locations.filter((l) => l.is_active ?? l.isActive ?? true);
  }, [locations]);

  // Filtered & Sorted locations
  const filteredLocations = useMemo(() => {
    let result = [...activeLocations];

    // Search query
    const q = searchQuery.toLowerCase().trim();
    if (q) {
      result = result.filter(
        (loc) =>
          (loc.location_name || loc.name || '').toLowerCase().includes(q)
      );
    }

    // CBD Filter
    if (cbdFilter === 'CBD_ONLY') {
      result = result.filter((loc) => Boolean(loc.is_cbd ?? loc.isCbd));
    } else if (cbdFilter === 'OUTSIDE_CBD') {
      result = result.filter((loc) => !Boolean(loc.is_cbd ?? loc.isCbd));
    }

    // Sort
    result.sort((a, b) => {
      const nameA = a.location_name || a.name || '';
      const nameB = b.location_name || b.name || '';
      const priceA = a.price ?? a.standardPrice ?? 0;
      const priceB = b.price ?? b.standardPrice ?? 0;

      switch (sortOption) {
        case 'name_asc':
          return nameA.localeCompare(nameB);
        case 'name_desc':
          return nameB.localeCompare(nameA);
        case 'price_asc':
          return priceA - priceB;
        case 'price_desc':
          return priceB - priceA;
        default:
          return nameA.localeCompare(nameB);
      }
    });

    return result;
  }, [activeLocations, searchQuery, cbdFilter, sortOption]);

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Official Location & Price Directory">
      <div className="h-[75vh] flex flex-col bg-[var(--bg-app)] text-[var(--text-main)]">
        {/* Info Banner for Shops */}
        <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs flex items-center gap-2 mb-3 shrink-0">
          <Info className="w-4 h-4 text-indigo-500 shrink-0" />
          <p className="text-[11px] text-[var(--text-main)] font-medium leading-tight">
            Official delivery rates for all approved drop-off zones. Rates are fixed and verified by Central Dispatch.
          </p>
        </div>

        {/* Search & Controls */}
        <div className="space-y-2 mb-3 shrink-0">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search approved delivery location..."
              className="w-full pl-9 pr-8 py-2 text-xs rounded-xl bg-[var(--bg-card)] border border-[var(--border-main)] text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--brand-primary)]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-[var(--text-muted)] hover:text-[var(--text-main)]"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Filter Chips & Sort Selector */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            {/* CBD Filter Tabs */}
            <div className="flex items-center gap-1 bg-[var(--bg-card)] p-0.5 rounded-xl border border-[var(--border-main)] text-[10px] font-extrabold">
              <button
                onClick={() => setCbdFilter('ALL')}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  cbdFilter === 'ALL'
                    ? 'bg-[var(--brand-primary)] text-white shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                All Zones
              </button>
              <button
                onClick={() => setCbdFilter('CBD_ONLY')}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  cbdFilter === 'CBD_ONLY'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                CBD Only
              </button>
              <button
                onClick={() => setCbdFilter('OUTSIDE_CBD')}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  cbdFilter === 'OUTSIDE_CBD'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                Outside CBD
              </button>
            </div>

            {/* Sort Select */}
            <div className="w-40">
              <AppSelect
                options={[
                  { value: 'name_asc', label: 'Name (A-Z)' },
                  { value: 'name_desc', label: 'Name (Z-A)' },
                  { value: 'price_asc', label: 'Price (Low → High)' },
                  { value: 'price_desc', label: 'Price (High → Low)' },
                ]}
                value={sortOption}
                onChange={(val) => setSortOption(val as LocationSortOption)}
                isSearchable={false}
              />
            </div>
          </div>
        </div>

        {/* Directory List View */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-0.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-[var(--text-muted)]">
            <span>Locations Found ({filteredLocations.length})</span>
            <span className="font-mono text-[10px]">Read-Only</span>
          </div>

          {filteredLocations.length === 0 ? (
            <div className="py-12 text-center text-xs text-[var(--text-muted)] font-mono">
              No approved locations found matching search criteria.
            </div>
          ) : (
            <div className="space-y-2">
              {filteredLocations.map((loc) => {
                const name = loc.location_name || loc.name || 'Unnamed';
                const price = loc.price ?? loc.standardPrice ?? 0;
                const isCbd = Boolean(loc.is_cbd ?? loc.isCbd);

                return (
                  <div
                    key={loc.id}
                    onClick={() => setSelectedLocation(loc)}
                    className="p-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-main)] hover:border-[var(--brand-primary)] active:scale-[0.99] cursor-pointer flex items-center justify-between gap-3 transition-all shadow-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-lime-500/10 text-lime-600 dark:text-lime-400 flex items-center justify-center shrink-0">
                        <MapPin className="w-4.5 h-4.5 stroke-[2.2]" />
                      </div>

                      <div className="min-w-0 pr-1">
                        <h4 className="text-xs font-extrabold text-[var(--text-main)] truncate">
                          📍 {name}
                        </h4>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          {isCbd ? (
                            <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                              CBD
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                              Outside CBD
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 font-mono">
                        KES {price.toLocaleString()}
                      </span>
                      <p className="text-[9px] text-[var(--text-muted)] font-medium mt-0.5">
                        Official Price
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Location Details Bottom Sheet */}
      {selectedLocation && (
        <BottomSheet
          isOpen={Boolean(selectedLocation)}
          onClose={() => setSelectedLocation(null)}
          title="Location Pricing Details"
        >
          <div className="p-4 space-y-4 text-[var(--text-main)]">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-lime-500/10 text-lime-600 dark:text-lime-400 flex items-center justify-center shrink-0">
                <MapPin className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[var(--text-main)]">
                  {selectedLocation.location_name || selectedLocation.name}
                </h3>
                <span className="text-xs font-bold text-[var(--text-muted)]">
                  Approved Standard Delivery Zone
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-main)] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-muted)]">Official Price:</span>
                <span className="text-lg font-black text-emerald-600 dark:text-emerald-400 font-mono">
                  KES {(selectedLocation.price ?? selectedLocation.standardPrice ?? 0).toLocaleString()}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[var(--border-main)]">
                <span className="text-xs font-medium text-[var(--text-muted)]">CBD Status:</span>
                {(selectedLocation.is_cbd ?? selectedLocation.isCbd) ? (
                  <span className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                    CBD
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                    Outside CBD
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[var(--border-main)]">
                <span className="text-xs font-medium text-[var(--text-muted)]">Status:</span>
                <span className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Active / Available
                </span>
              </div>
            </div>

            <p className="text-[11px] text-[var(--text-muted)] italic text-center">
              This price is fixed and regulated by Homage Logistics Central Dispatch.
            </p>

            <button
              onClick={() => setSelectedLocation(null)}
              className="w-full py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-main)] text-xs font-extrabold hover:bg-[var(--bg-card-hover)] transition-all"
            >
              Close Details
            </button>
          </div>
        </BottomSheet>
      )}
    </BottomSheet>
  );
};
