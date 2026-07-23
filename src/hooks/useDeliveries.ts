import { useDeliveryStore } from '../stores/deliveryStore';
import { useAuthStore } from '../stores/authStore';
import { DeliveryStatus, FailureReason, CreateDeliveryDTO, Delivery } from '../features/deliveries/types/delivery';
import { formatReference } from '../utils/reference';

export function useDeliveries() {
  const { deliveries: rawDeliveries, addDelivery, updateStatus, markCodReconciled, getDeliveryById } = useDeliveryStore();
  const { selectedShopId, selectedRiderId } = useAuthStore();

  // Enrich all deliveries with public reference numbers if missing
  const deliveries: Delivery[] = rawDeliveries.map((d) => ({
    ...d,
    referenceNo: d.referenceNo || formatReference('DLV', d.id, d.createdAt),
    returnParcelReferenceNo: d.hasReturnParcel
      ? d.returnParcelReferenceNo || formatReference('PCL', `${d.id}-PCL`, d.createdAt)
      : undefined,
  }));

  // Shop delivery matching logic (handles both 'shop-1' and 'SHOP-001' ID formats safely)
  const shopDeliveries = deliveries.filter((d) => {
    if (!selectedShopId) return true;
    if (d.shopId === selectedShopId) return true;

    const normalizedSelected = selectedShopId.toLowerCase().replace(/[^a-z0-9]/g, '');
    const normalizedDeliveryShop = d.shopId.toLowerCase().replace(/[^a-z0-9]/g, '');

    if (normalizedSelected === normalizedDeliveryShop) return true;

    // Default fallbacks for initial demo shops
    if (
      (selectedShopId === 'shop-1' || selectedShopId === 'SHOP-001') &&
      (d.shopId === 'shop-1' || d.shopId === 'SHOP-001')
    ) {
      return true;
    }

    return false;
  });

  const riderDeliveries = deliveries.filter((d) => {
    if (!selectedRiderId) return true;
    if (d.assignedRiderId === selectedRiderId) return true;

    const normRider = selectedRiderId.toLowerCase().replace(/[^a-z0-9]/g, '');
    const normDelRider = (d.assignedRiderId || '').toLowerCase().replace(/[^a-z0-9]/g, '');

    return normRider === normDelRider;
  });

  const activeRiderDeliveries = riderDeliveries.filter(
    (d) => d.status === 'ASSIGNED' || d.status === 'IN_PROGRESS'
  );

  const completedRiderDeliveries = riderDeliveries.filter(
    (d) => d.status === 'DELIVERED' || d.status === 'FAILED' || d.status === 'RETURNED'
  );

  const newRequests = deliveries.filter((d) => d.status === 'NEW_REQUEST');
  const readyForDispatch = deliveries.filter((d) => d.status === 'READY_FOR_DISPATCH');
  const assignedOrInProgress = deliveries.filter(
    (d) => d.status === 'ASSIGNED' || d.status === 'IN_PROGRESS'
  );
  const delivered = deliveries.filter((d) => d.status === 'DELIVERED');
  const failedOrReturned = deliveries.filter(
    (d) => d.status === 'FAILED' || d.status === 'RETURNED'
  );

  return {
    deliveries,
    shopDeliveries,
    riderDeliveries,
    activeRiderDeliveries,
    completedRiderDeliveries,
    pipelines: {
      newRequests,
      readyForDispatch,
      assignedOrInProgress,
      delivered,
      failedOrReturned,
    },
    addDelivery,
    updateStatus,
    markCodReconciled,
    getDeliveryById,
  };
}
