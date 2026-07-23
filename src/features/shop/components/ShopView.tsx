import React, { useState } from 'react';
import { useDeliveries } from '../../../hooks/useDeliveries';
import { useAuthStore } from '../../../stores/authStore';
import { INITIAL_SHOPS } from '../../../services/mockData';
import { Delivery } from '../../deliveries/types/delivery';
import { ShopHeaderStats } from './ShopHeaderStats';
import { ShopSubTabs } from './ShopSubTabs';
import { ShopDeliveryList } from './ShopDeliveryList';
import { ShopRequestPickupSheet } from './ShopRequestPickupSheet';
import { ShopAuditTrailSheet } from './ShopAuditTrailSheet';

interface ShopViewProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

export const ShopView: React.FC<ShopViewProps> = ({
  activeTab = 'active',
  onTabChange,
}) => {
  const { shopDeliveries, addDelivery } = useDeliveries();
  const { selectedShopId } = useAuthStore();
  const [activeSubTab, setActiveSubTab] = useState<'active' | 'history'>(
    activeTab === 'history' ? 'history' : 'active'
  );
  const [isRequestSheetOpen, setIsRequestSheetOpen] = useState(false);
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);

  // Sync bottom nav tab changes
  React.useEffect(() => {
    if (activeTab === 'history') {
      setActiveSubTab('history');
    } else if (activeTab === 'active') {
      setActiveSubTab('active');
    } else if (activeTab === 'new_request') {
      setIsRequestSheetOpen(true);
    }
  }, [activeTab]);

  const handleSubTabChange = (tab: 'active' | 'history') => {
    setActiveSubTab(tab);
    if (onTabChange) {
      onTabChange(tab);
    }
  };

  const activeShop = INITIAL_SHOPS.find((s) => s.id === selectedShopId) || INITIAL_SHOPS[0];

  const activeDeliveries = shopDeliveries.filter(
    (d) => d.status !== 'DELIVERED' && d.status !== 'FAILED' && d.status !== 'RETURNED'
  );
  const historyDeliveries = shopDeliveries.filter(
    (d) => d.status === 'DELIVERED' || d.status === 'FAILED' || d.status === 'RETURNED'
  );

  return (
    <div className="max-w-lg mx-auto px-3.5 py-3 space-y-3.5 pb-24">
      {/* Shop Info & Quick Stats Header */}
      <ShopHeaderStats
        shopName={activeShop.name}
        shopLocation={activeShop.location}
        activeCount={activeDeliveries.length}
        completedCount={historyDeliveries.length}
        onRequestPickup={() => setIsRequestSheetOpen(true)}
      />

      {/* Active vs History SubTabs */}
      <ShopSubTabs
        activeSubTab={activeSubTab}
        onSubTabChange={handleSubTabChange}
        activeCount={activeDeliveries.length}
        historyCount={historyDeliveries.length}
      />

      {/* Deliveries List */}
      <ShopDeliveryList
        activeSubTab={activeSubTab}
        activeDeliveries={activeDeliveries}
        historyDeliveries={historyDeliveries}
        onSelectDelivery={setSelectedDelivery}
        onRequestPickup={() => setIsRequestSheetOpen(true)}
      />

      {/* Create Delivery Bottom Sheet Form */}
      <ShopRequestPickupSheet
        isOpen={isRequestSheetOpen}
        onClose={() => setIsRequestSheetOpen(false)}
        shopName={activeShop.name}
        shopId={activeShop.id}
        shopPhone={activeShop.phone}
        onSubmitDelivery={addDelivery}
      />

      {/* Audit Trail Sheet */}
      <ShopAuditTrailSheet
        selectedDelivery={selectedDelivery}
        onClose={() => setSelectedDelivery(null)}
      />
    </div>
  );
};
