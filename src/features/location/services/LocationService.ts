import {
  DeliveryLocation,
  LocationQueryParams,
  PaginatedLocationsResponse,
  NegotiatedPriceRecord,
} from '../types/location';
import { INITIAL_LOCATIONS } from '../data/initialLocations';

const STORAGE_KEY_LOCATIONS = 'homage_delivery_locations_v2';
const STORAGE_KEY_NEGOTIATIONS = 'homage_location_negotiations_v1';

class LocationServiceClass {
  private locations: DeliveryLocation[] = [];
  private negotiations: NegotiatedPriceRecord[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const storedLocs = localStorage.getItem(STORAGE_KEY_LOCATIONS);
      if (storedLocs) {
        this.locations = JSON.parse(storedLocs);
      } else {
        this.locations = [...INITIAL_LOCATIONS];
        this.saveToStorage();
      }

      const storedNeg = localStorage.getItem(STORAGE_KEY_NEGOTIATIONS);
      if (storedNeg) {
        this.negotiations = JSON.parse(storedNeg);
      }
    } catch (e) {
      console.error('Error loading location storage:', e);
      this.locations = [...INITIAL_LOCATIONS];
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY_LOCATIONS, JSON.stringify(this.locations));
      localStorage.setItem(STORAGE_KEY_NEGOTIATIONS, JSON.stringify(this.negotiations));
    } catch (e) {
      console.error('Error saving location storage:', e);
    }
  }

  /**
   * Server-side Query Engine:
   * Handles server-side searching, sorting, filtering, counting & pagination (100/page).
   */
  queryLocations(params: LocationQueryParams = {}): PaginatedLocationsResponse {
    const page = Math.max(1, params.page || 1);
    const pageSize = Math.max(1, params.pageSize || 100);
    const search = (params.search || '').trim().toLowerCase();
    const sortBy = params.sortBy || 'name_asc';

    let filtered = [...this.locations];

    // Server-side searching (ilike location_name)
    if (search) {
      filtered = filtered.filter((loc) =>
        loc.location_name.toLowerCase().includes(search)
      );
    }

    // Filter by CBD or Active if specified
    if (params.isCbd !== undefined) {
      filtered = filtered.filter((loc) => loc.is_cbd === params.isCbd);
    }
    if (params.isActive !== undefined) {
      filtered = filtered.filter((loc) => loc.is_active === params.isActive);
    }

    // Server-side sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name_asc':
          return a.location_name.localeCompare(b.location_name);
        case 'name_desc':
          return b.location_name.localeCompare(a.location_name);
        case 'price_asc':
          return a.price - b.price;
        case 'price_desc':
          return b.price - a.price;
        case 'newest':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'oldest':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        default:
          return a.location_name.localeCompare(b.location_name);
      }
    });

    const total = filtered.length;
    const totalPages = Math.ceil(total / pageSize) || 1;
    const startIndex = (page - 1) * pageSize;
    const paginatedData = filtered.slice(startIndex, startIndex + pageSize);

    // Compute metric statistics
    const stats = this.getStats();

    return {
      data: paginatedData,
      total,
      page,
      pageSize,
      totalPages,
      stats,
    };
  }

  getStats() {
    const total = this.locations.length;
    const active = this.locations.filter((l) => l.is_active).length;
    const cbd = this.locations.filter((l) => l.is_cbd).length;
    const outsideCbd = total - cbd;

    return {
      total,
      active,
      cbd,
      outsideCbd,
    };
  }

  searchLocations(query: string): DeliveryLocation[] {
    return this.queryLocations({ search: query, pageSize: 100 }).data;
  }

  getAllLocations(): DeliveryLocation[] {
    return [...this.locations];
  }

  getLocationById(id: string): DeliveryLocation | undefined {
    return this.locations.find((l) => l.id === id);
  }

  createLocation(data: { location_name: string; price: number; is_cbd: boolean; created_by?: string }): DeliveryLocation {
    const now = new Date().toISOString();
    const newLoc: DeliveryLocation = {
      id: `loc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      location_name: data.location_name.trim(),
      price: Number(data.price),
      is_cbd: Boolean(data.is_cbd),
      is_active: true,
      created_at: now,
      updated_at: now,
      created_by: data.created_by || 'Dispatcher',
      // Legacy compatibility properties
      name: data.location_name.trim(),
      standardPrice: Number(data.price),
      isCbd: Boolean(data.is_cbd),
      isActive: true,
    };

    this.locations.unshift(newLoc);
    this.saveToStorage();
    return newLoc;
  }

  updateLocation(
    id: string,
    updates: Partial<{ location_name: string; price: number; is_cbd: boolean; is_active: boolean }>
  ): DeliveryLocation | null {
    const index = this.locations.findIndex((l) => l.id === id);
    if (index === -1) return null;

    const existing = this.locations[index];
    const updatedLoc: DeliveryLocation = {
      ...existing,
      location_name: updates.location_name !== undefined ? updates.location_name.trim() : existing.location_name,
      price: updates.price !== undefined ? Number(updates.price) : existing.price,
      is_cbd: updates.is_cbd !== undefined ? Boolean(updates.is_cbd) : existing.is_cbd,
      is_active: updates.is_active !== undefined ? Boolean(updates.is_active) : existing.is_active,
      updated_at: new Date().toISOString(),
    };

    // Keep legacy fallback sync
    updatedLoc.name = updatedLoc.location_name;
    updatedLoc.standardPrice = updatedLoc.price;
    updatedLoc.isCbd = updatedLoc.is_cbd;
    updatedLoc.isActive = updatedLoc.is_active;

    this.locations[index] = updatedLoc;
    this.saveToStorage();
    return updatedLoc;
  }

  deleteLocation(id: string): boolean {
    const initialLen = this.locations.length;
    this.locations = this.locations.filter((l) => l.id !== id);
    if (this.locations.length !== initialLen) {
      this.saveToStorage();
      return true;
    }
    return false;
  }

  restoreLocation(loc: DeliveryLocation) {
    if (!this.locations.some((l) => l.id === loc.id)) {
      this.locations.unshift(loc);
      this.saveToStorage();
    }
  }

  toggleLocationStatus(id: string, is_active: boolean): boolean {
    const loc = this.getLocationById(id);
    if (!loc) return false;
    loc.is_active = is_active;
    loc.isActive = is_active;
    loc.updated_at = new Date().toISOString();
    this.saveToStorage();
    return true;
  }

  // Negotiated Prices
  recordNegotiatedPrice(record: Omit<NegotiatedPriceRecord, 'id' | 'requestedAt'>): NegotiatedPriceRecord {
    const newRecord: NegotiatedPriceRecord = {
      ...record,
      id: `neg-${Date.now()}`,
      requestedAt: new Date().toISOString(),
    };
    this.negotiations.unshift(newRecord);
    this.saveToStorage();
    return newRecord;
  }

  getNegotiations(): NegotiatedPriceRecord[] {
    return this.negotiations;
  }

  approveNegotiation(id: string, approvedBy: string, status: 'APPROVED' | 'REJECTED' = 'APPROVED'): void {
    const neg = this.negotiations.find((n) => n.id === id);
    if (neg) {
      neg.status = status;
      neg.approvedBy = approvedBy;
      if (status === 'APPROVED') {
        this.createLocation({
          location_name: neg.locationName,
          price: neg.finalPrice || neg.suggestedPrice,
          is_cbd: false,
          created_by: `Approved for ${neg.requestedBy}`,
        });
      }
      this.saveToStorage();
    }
  }
}

export const LocationService = new LocationServiceClass();
