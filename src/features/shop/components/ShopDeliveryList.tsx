import React, { useState, useMemo } from 'react';
import { Delivery, DeliveryStatus, PaymentType } from '../../deliveries/types/delivery';
import { DeliveryCard } from '../../../components/mobile/DeliveryCard';
import {
  Package,
  Plus,
  Filter,
  RefreshCw,
  ChevronDown,
  X,
  Banknote,
  MapPin,
} from 'lucide-react';
import { nativeService } from '../../../services/nativeService';
import { useTrashArchiveStore } from '../../../stores/trashArchiveStore';
import { useAuthStore } from '../../../stores/authStore';
import { formatReference } from '../../../utils/reference';
import { AppSearchInput } from '../../../components/inputs';
import { AppSelect } from '../../../components/common/AppSelect';

interface ShopDeliveryListProps {
  activeSubTab: 'active' | 'history';
  activeDeliveries: Delivery[];
  historyDeliveries: Delivery[];
  onSelectDelivery: (delivery: Delivery) => void;
  onRequestPickup: () => void;
  onRefresh?: () => void;
}

export const ShopDeliveryList: React.FC<ShopDeliveryListProps> = ({
  activeSubTab,
  activeDeliveries,
  historyDeliveries,
  onSelectDelivery,
  onRequestPickup,
  onRefresh,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<'ALL' | PaymentType>('ALL');
  const [zoneFilter, setZoneFilter] = useState<'ALL' | 'WITHIN_CBD' | 'OUTSIDE_CBD'>('ALL');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [visibleCount, setVisibleCount] = useState(6);

  const { softDeleteItem, archiveItem } = useTrashArchiveStore();
  const { currentUser } = useAuthStore();

  const baseDeliveries = activeSubTab === 'active' ? activeDeliveries : historyDeliveries;

  // Search & Filter Logic
  const filteredDeliveries = useMemo(() => {
    return baseDeliveries.filter((d) => {
      // Reference matching
      const refNo = d.referenceNo || formatReference('DLV', d.id, d.createdAt);
      const query = searchQuery.trim().toLowerCase();

      const matchesQuery =
        !query ||
        refNo.toLowerCase().includes(query) ||
        d.id.toLowerCase().includes(query) ||
        d.customerName.toLowerCase().includes(query) ||
        d.destination.toLowerCase().includes(query) ||
        d.customerPhone.toLowerCase().includes(query) ||
        (d.assignedRiderName && d.assignedRiderName.toLowerCase().includes(query));

      const matchesPayment =
        paymentFilter === 'ALL' || d.paymentType === paymentFilter;

      const matchesZone =
        zoneFilter === 'ALL' || d.deliveryType === zoneFilter;

      return matchesQuery && matchesPayment && matchesZone;
    });
  }, [baseDeliveries, searchQuery, paymentFilter, zoneFilter]);

  const paginatedDeliveries = filteredDeliveries.slice(0, visibleCount);
  const hasMore = visibleCount < filteredDeliveries.length;

  const handlePullToRefresh = () => {
    nativeService.hapticImpact('medium');
    setIsRefreshing(true);
    if (onRefresh) onRefresh();
    setTimeout(() => {
      setIsRefreshing(false);
    }, 800);
  };

  const handleLoadMore = () => {
    nativeService.hapticImpact('light');
    setVisibleCount((prev) => prev + 6);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setPaymentFilter('ALL');
    setZoneFilter('ALL');
  };

  const hasActiveFilters =
    searchQuery !== '' || paymentFilter !== 'ALL' || zoneFilter !== 'ALL';

  return (
    <div className="space-y-3.5">
      {/* Controls Bar: Search, Filters & Pull-to-refresh */}
      <div className="bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-2.5 shadow-2xs">
        <div className="flex items-center gap-2">
          {/* Search Bar */}
          <div className="flex-1">
            <AppSearchInput
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reference (DLV-...), customer, destination..."
              onClear={() => setSearchQuery('')}
              variant="filled"
            />
          </div>

          {/* Refresh Button */}
          <button
            onClick={handlePullToRefresh}
            title="Pull to Refresh Deliveries"
            className={`p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition active:scale-95 ${
              isRefreshing ? 'animate-spin text-amber-500' : ''
            }`}
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Chips */}
        <div className="flex items-center justify-between gap-1.5 overflow-x-auto pb-0.5 scrollbar-none text-[11px]">
          <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
            {/* Payment Filter */}
            <div className="w-32">
              <AppSelect
                options={[
                  { value: 'ALL', label: 'All Payment' },
                  { value: 'COD', label: 'COD Cash' },
                  { value: 'PAID', label: 'Prepaid' },
                ]}
                value={paymentFilter}
                onChange={(val) => setPaymentFilter(val as any)}
                isSearchable={false}
              />
            </div>

            {/* Zone Filter */}
            <div className="w-32">
              <AppSelect
                options={[
                  { value: 'ALL', label: 'All Zones' },
                  { value: 'WITHIN_CBD', label: 'CBD Zone' },
                  { value: 'OUTSIDE_CBD', label: 'Outside CBD' },
                ]}
                value={zoneFilter}
                onChange={(val) => setZoneFilter(val as any)}
                isSearchable={false}
              />
            </div>
          </div>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-[10px] font-bold text-rose-600 hover:underline flex items-center gap-0.5 shrink-0"
            >
              <X className="w-3 h-3" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Deliveries Count Banner */}
      <div className="flex items-center justify-between px-1 text-xs font-semibold text-slate-500">
        <span>
          Showing {paginatedDeliveries.length} of {filteredDeliveries.length}{' '}
          {activeSubTab === 'active' ? 'active' : 'historical'} deliveries
        </span>
        {isRefreshing && (
          <span className="text-amber-500 text-[11px] font-bold animate-pulse">
            Refreshing list...
          </span>
        )}
      </div>

      {/* Empty State */}
      {filteredDeliveries.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 text-center space-y-3">
          <Package className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
          <div>
            <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs">
              {hasActiveFilters
                ? 'No deliveries match search filters'
                : activeSubTab === 'active'
                ? 'No Active Pickup Requests'
                : 'No Completed History Yet'}
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium max-w-xs mx-auto">
              {hasActiveFilters
                ? 'Try clearing your search query or changing filter settings.'
                : activeSubTab === 'active'
                ? 'Request a new courier pickup to start sending parcels.'
                : 'Completed and closed orders will appear here.'}
            </p>
          </div>

          {hasActiveFilters ? (
            <button
              onClick={clearFilters}
              className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold"
            >
              Reset Filters
            </button>
          ) : (
            <button
              onClick={() => {
                nativeService.hapticImpact('medium');
                onRequestPickup();
              }}
              className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-400 text-amber-400 dark:text-slate-950 text-xs font-black inline-flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              Request Pickup Now
            </button>
          )}
        </div>
      ) : (
        /* Deliveries List Cards */
        <div className="space-y-3">
          {paginatedDeliveries.map((del) => {
            const refNo = del.referenceNo || formatReference('DLV', del.id, del.createdAt);
            return (
              <DeliveryCard
                key={del.id}
                delivery={del}
                onSelect={onSelectDelivery}
                onDelete={() =>
                  softDeleteItem({
                    itemId: del.id,
                    itemType: 'delivery',
                    title: del.customerName || 'Delivery Order',
                    subtitle: `${del.destination} • ${del.shopName}`,
                    publicReference: refNo,
                    itemData: del,
                    userId: currentUser?.id,
                    actorName: currentUser?.fullName,
                  })
                }
                onArchive={() =>
                  archiveItem({
                    itemId: del.id,
                    itemType: 'delivery',
                    title: del.customerName || 'Delivery Order',
                    subtitle: `${del.destination} • ${del.shopName}`,
                    publicReference: refNo,
                    itemData: del,
                    userId: currentUser?.id,
                    actorName: currentUser?.fullName,
                  })
                }
              />
            );
          })}

          {/* Load More Pagination Button */}
          {hasMore && (
            <div className="pt-2 text-center">
              <button
                onClick={handleLoadMore}
                className="px-5 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-2xs hover:bg-slate-50 transition active:scale-98"
              >
                Load More Deliveries ({filteredDeliveries.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
