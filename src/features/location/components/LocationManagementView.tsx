import React, { useEffect } from 'react';
import { useLocationStore } from '../stores/locationStore';
import { LocationStatsBadge } from './LocationStatsBadge';
import { LocationSearchBar } from './LocationSearchBar';
import { LocationSortMenu } from './LocationSortMenu';
import { LocationTable } from './LocationTable';
import { LocationPagination } from './LocationPagination';
import { LocationFAB } from './LocationFAB';
import { LocationModal } from './LocationModal';
import { EmptyLocations } from './EmptyLocations';
import { LoadingLocations } from './LoadingLocations';

export const LocationManagementView: React.FC = () => {
  const {
    paginatedData,
    searchQuery,
    sortBy,
    page,
    pageSize,
    isLoading,
    isModalOpen,
    editingLocation,
    loadLocations,
    setSearchQuery,
    setSortBy,
    setPage,
    openAddModal,
    openEditModal,
    closeModal,
    createLocation,
    updateLocation,
    deleteLocation,
    toggleStatus,
  } = useLocationStore();

  useEffect(() => {
    loadLocations();
  }, [loadLocations]);

  const handleSaveLocation = (data: { location_name: string; price: number; is_cbd: boolean }) => {
    if (editingLocation) {
      updateLocation(editingLocation.id, data);
    } else {
      createLocation(data);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto space-y-3 pb-24 relative min-h-[500px]">
      {/* Compact Mobile Statistic Badges */}
      <LocationStatsBadge stats={paginatedData.stats} />

      {/* Control Bar: Debounced Search & Server-Side Sorting */}
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <LocationSearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by Location Name..."
          />
        </div>
        <LocationSortMenu value={sortBy} onChange={setSortBy} />
      </div>

      {/* Location List / Table Body */}
      {isLoading ? (
        <LoadingLocations />
      ) : paginatedData.data.length === 0 ? (
        <EmptyLocations
          searchQuery={searchQuery}
          onClearSearch={() => setSearchQuery('')}
          onAddLocation={openAddModal}
        />
      ) : (
        <div className="rounded-2xl shadow-xs overflow-hidden">
          <LocationTable
            locations={paginatedData.data}
            onEdit={openEditModal}
            onDelete={deleteLocation}
            onToggleStatus={toggleStatus}
          />
          <LocationPagination
            page={page}
            pageSize={pageSize}
            total={paginatedData.total}
            totalPages={paginatedData.totalPages}
            onPageChange={setPage}
          />
        </div>
      )}

      {/* Floating Action Button (FAB) */}
      <LocationFAB onClick={openAddModal} />

      {/* Add / Edit Location Modal (Bottom sheet on mobile) */}
      <LocationModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSave={handleSaveLocation}
        editingLocation={editingLocation}
      />
    </div>
  );
};
