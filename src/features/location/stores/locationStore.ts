import { create } from 'zustand';
import {
  DeliveryLocation,
  LocationQueryParams,
  LocationSortBy,
  PaginatedLocationsResponse,
  NegotiatedPriceRecord,
} from '../types/location';
import { LocationService } from '../services/LocationService';
import { useTrashArchiveStore } from '../../../stores/trashArchiveStore';
import { TrashArchiveService } from '../../../services/backend/TrashArchiveService';

interface LocationState {
  locations: DeliveryLocation[];
  paginatedData: PaginatedLocationsResponse;
  searchQuery: string;
  sortBy: LocationSortBy;
  page: number;
  pageSize: number;
  isLoading: boolean;

  // Modals & Sheets
  isModalOpen: boolean;
  editingLocation: DeliveryLocation | null;
  isManagementSheetOpen: boolean;

  negotiations: NegotiatedPriceRecord[];

  // Actions
  loadLocations: () => void;
  setSearchQuery: (query: string) => void;
  setSortBy: (sort: LocationSortBy) => void;
  setPage: (page: number) => void;

  openAddModal: () => void;
  openEditModal: (loc: DeliveryLocation) => void;
  closeModal: () => void;
  setManagementSheetOpen: (open: boolean) => void;

  createLocation: (data: { location_name: string; price: number; is_cbd: boolean }) => DeliveryLocation;
  updateLocation: (id: string, data: Partial<{ location_name: string; price: number; is_cbd: boolean; is_active: boolean }>) => void;
  deleteLocation: (id: string) => void;
  toggleStatus: (id: string, is_active: boolean) => void;

  recordNegotiatedPrice: (record: Omit<NegotiatedPriceRecord, 'id' | 'requestedAt'>) => NegotiatedPriceRecord;
  approveNegotiation: (id: string, approvedBy: string, status?: 'APPROVED' | 'REJECTED') => void;
}

const DEFAULT_PAGINATED: PaginatedLocationsResponse = {
  data: [],
  total: 0,
  page: 1,
  pageSize: 100,
  totalPages: 1,
  stats: {
    total: 0,
    active: 0,
    cbd: 0,
    outsideCbd: 0,
  },
};

export const useLocationStore = create<LocationState>((set, get) => ({
  locations: [],
  paginatedData: DEFAULT_PAGINATED,
  searchQuery: '',
  sortBy: 'name_asc',
  page: 1,
  pageSize: 100,
  isLoading: false,

  isModalOpen: false,
  editingLocation: null,
  isManagementSheetOpen: false,

  negotiations: [],

  loadLocations: () => {
    set({ isLoading: true });
    const { page, pageSize, searchQuery, sortBy } = get();
    const result = LocationService.queryLocations({
      page,
      pageSize,
      search: searchQuery,
      sortBy,
    });

    const negs = LocationService.getNegotiations();
    const allLocs = LocationService.getAllLocations();

    set({
      locations: allLocs,
      paginatedData: result,
      negotiations: negs,
      isLoading: false,
    });
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query, page: 1 });
    get().loadLocations();
  },

  setSortBy: (sort) => {
    set({ sortBy: sort, page: 1 });
    get().loadLocations();
  },

  setPage: (p) => {
    set({ page: p });
    get().loadLocations();
  },

  openAddModal: () => {
    set({ isModalOpen: true, editingLocation: null });
  },

  openEditModal: (loc) => {
    set({ isModalOpen: true, editingLocation: loc });
  },

  closeModal: () => {
    set({ isModalOpen: false, editingLocation: null });
  },

  setManagementSheetOpen: (open) => {
    set({ isManagementSheetOpen: open });
  },

  createLocation: (data) => {
    const created = LocationService.createLocation(data);
    get().loadLocations();
    return created;
  },

  updateLocation: (id, updates) => {
    LocationService.updateLocation(id, updates);
    get().loadLocations();
  },

  deleteLocation: (id) => {
    const target = get().locations.find((l) => l.id === id);
    if (target) {
      const locName = target.location_name || target.name || 'Location';
      useTrashArchiveStore.getState().softDeleteItem({
        itemId: target.id,
        itemType: 'location',
        title: `Location: ${locName}`,
        subtitle: `Standard Rate: KES ${target.price || target.standardPrice || 0}`,
        publicReference: `LOC-${target.id.slice(-4)}`,
        itemData: target,
        userId: 'USR-CURRENT',
        actorName: 'User',
        onExecuteDeleteStoreAction: () => {
          get().loadLocations();
        },
      });

      TrashArchiveService.softDelete({
        userId: 'USR-CURRENT',
        itemType: 'location',
        itemId: target.id,
        publicReference: `LOC-${target.id.slice(-4)}`,
      });
    }

    LocationService.deleteLocation(id);
    get().loadLocations();
  },

  toggleStatus: (id, is_active) => {
    LocationService.toggleLocationStatus(id, is_active);
    get().loadLocations();
  },

  recordNegotiatedPrice: (record) => {
    const newNeg = LocationService.recordNegotiatedPrice(record);
    set((state) => ({ negotiations: [newNeg, ...state.negotiations] }));
    return newNeg;
  },

  approveNegotiation: (id, approvedBy, status = 'APPROVED') => {
    LocationService.approveNegotiation(id, approvedBy, status);
    set({
      negotiations: LocationService.getNegotiations(),
    });
    get().loadLocations();
  },
}));
