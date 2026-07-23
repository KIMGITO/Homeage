export interface DeliveryLocation {
  id: string;
  location_name: string;
  price: number;
  is_cbd: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  created_by?: string;

  // Legacy fallback getters
  name?: string;
  standardPrice?: number;
  isCbd?: boolean;
  isActive?: boolean;
  zoneType?: ZoneType;
  zone?: ZoneType;
  area?: string;
  region?: string;
  landmark?: string;
  aliases?: string[];
  description?: string;
}

export type ZoneType = 'CBD' | 'CBD_EXTENSION' | 'NEAR_SUBURB' | 'OUTER_SUBURB' | 'METRO' | 'OUTSKIRTS';
export type NegotiationStatus = 'AWAITING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'ADJUSTED';

export type LocationSortBy = 'name_asc' | 'name_desc' | 'price_asc' | 'price_desc' | 'newest' | 'oldest';

export interface LocationQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  sortBy?: LocationSortBy;
  isCbd?: boolean;
  isActive?: boolean;
}

export interface PaginatedLocationsResponse {
  data: DeliveryLocation[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  stats: {
    total: number;
    active: number;
    cbd: number;
    outsideCbd: number;
  };
}

export interface NegotiatedPriceRecord {
  id: string;
  deliveryId?: string;
  locationId?: string;
  locationName: string;
  suggestedPrice: number;
  finalPrice: number;
  priceDifference: number;
  reason: string;
  status: NegotiationStatus;
  approvedBy?: string;
  requestedBy: string;
  requestedAt: string;
}
