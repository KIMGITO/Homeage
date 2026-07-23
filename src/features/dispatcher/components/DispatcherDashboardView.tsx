import React, { useState } from 'react';
import { useDeliveries } from '../../../hooks/useDeliveries';
import { useRiders } from '../../../hooks/useRiders';
import { useWallet } from '../../../hooks/useWallet';
import { useDispatcher } from '../../../hooks/useDispatcher';
import { StatCard } from '../../../components/mobile/StatCard';
import { Delivery } from '../../deliveries/types/delivery';
import { Rider } from '../../riders/types/rider';
import { Package, Compass } from 'lucide-react';

import { DispatcherPipelineView } from './DispatcherPipelineView';
import { DispatcherRidersView } from './DispatcherRidersView';
import { DispatcherReconcileView } from './DispatcherReconcileView';
import { DispatcherClosingView } from './DispatcherClosingView';
import { DispatcherUserManagementView } from './DispatcherUserManagementView';
import { RiderEarningsManagement } from '../../../components/dispatcher/RiderEarningsManagement';
import { LocationManagementView } from '../../location/components/LocationManagementView';
import { AssignRiderSheet } from './AssignRiderSheet';
import { ReconcileRiderSheet } from './ReconcileRiderSheet';
import { OnboardRiderSheet } from './OnboardRiderSheet';
import { DailyClosingSheet } from './DailyClosingSheet';

interface DispatcherDashboardViewProps {
  activeTab: string;
}

export const DispatcherDashboardView: React.FC<DispatcherDashboardViewProps> = ({ activeTab }) => {
  const { pipelines } = useDeliveries();
  const { riders, activeRiders, addRider, updateRiderStatus } = useRiders();
  const { reconciliations } = useWallet();
  const { verifyParcel, assignRider, processRiderCodHandover, executeDailyClosing, dailyClosings } =
    useDispatcher();

  // Sheet States
  const [assignDeliveryModal, setAssignDeliveryModal] = useState<Delivery | null>(null);
  const [selectedRiderForAssign, setSelectedRiderForAssign] = useState<string>('');
  const [reconcileRiderModal, setReconcileRiderModal] = useState<Rider | null>(null);
  const [collectedCashInput, setCollectedCashInput] = useState<number>(0);
  const [reconcileNotes, setReconcileNotes] = useState<string>('');
  const [isAddRiderOpen, setIsAddRiderOpen] = useState(false);
  const [isDailyClosingOpen, setIsDailyClosingOpen] = useState(false);

  const handleVerify = (delivery: Delivery) => {
    verifyParcel(delivery.id, 'Parcel physically received at desk');
  };

  const handleOpenAssignModal = (delivery: Delivery) => {
    setAssignDeliveryModal(delivery);
    if (activeRiders.length > 0) {
      setSelectedRiderForAssign(activeRiders[0].id);
    }
  };

  const handleConfirmAssign = () => {
    if (assignDeliveryModal && selectedRiderForAssign) {
      assignRider(assignDeliveryModal.id, selectedRiderForAssign);
      setAssignDeliveryModal(null);
    }
  };

  const handleOpenReconcile = (rider: Rider) => {
    setReconcileRiderModal(rider);
    setCollectedCashInput(rider.cashPouch);
    setReconcileNotes('');
  };

  const handleConfirmReconcile = () => {
    if (reconcileRiderModal) {
      processRiderCodHandover(
        reconcileRiderModal.id,
        collectedCashInput,
        'Head Dispatcher',
        reconcileNotes || 'Handover verified'
      );
      setReconcileRiderModal(null);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-3.5 py-3 space-y-3.5 pb-24">
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-2 gap-2">
        <StatCard
          title="New Requests"
          value={pipelines.newRequests.length}
          subtext="Unverified parcels"
          variant="amber"
          icon={Package}
        />
        <StatCard
          title="In Transit"
          value={pipelines.assignedOrInProgress.length}
          subtext="On the road"
          variant="indigo"
          icon={Compass}
        />
      </div>

      {/* RENDER ACTIVE TAB */}
      {activeTab === 'pipeline' && (
        <DispatcherPipelineView
          pipelines={pipelines}
          onVerify={handleVerify}
          onOpenAssignModal={handleOpenAssignModal}
        />
      )}

      {activeTab === 'users' && <DispatcherUserManagementView />}

      {(activeTab === 'locations' || activeTab === 'LOCATION_PRICING' || activeTab === 'pricing') && (
        <LocationManagementView />
      )}

      {activeTab === 'riders' && (
        <DispatcherRidersView
          riders={riders}
          onOpenAddRider={() => setIsAddRiderOpen(true)}
          onOpenReconcile={handleOpenReconcile}
          onToggleRiderStatus={(r) =>
            updateRiderStatus(r.id, r.status === 'ACTIVE' ? 'OFFLINE' : 'ACTIVE')
          }
        />
      )}

      {activeTab === 'reconcile' && (
        <DispatcherReconcileView
          riders={riders}
          reconciliations={reconciliations}
          onOpenReconcile={handleOpenReconcile}
        />
      )}

      {(activeTab === 'earnings' || activeTab === 'rider-earnings' || activeTab === 'RIDER_EARNINGS') && (
        <RiderEarningsManagement />
      )}

      {activeTab === 'closing' && (
        <DispatcherClosingView
          dailyClosings={dailyClosings}
          onOpenClosingSheet={() => setIsDailyClosingOpen(true)}
        />
      )}

      {/* MODAL SHEETS */}
      <AssignRiderSheet
        delivery={assignDeliveryModal}
        activeRiders={activeRiders}
        selectedRiderId={selectedRiderForAssign}
        onSelectRider={setSelectedRiderForAssign}
        onConfirmAssign={handleConfirmAssign}
        onClose={() => setAssignDeliveryModal(null)}
      />

      <ReconcileRiderSheet
        rider={reconcileRiderModal}
        collectedCashInput={collectedCashInput}
        reconcileNotes={reconcileNotes}
        onChangeCollectedCash={setCollectedCashInput}
        onChangeNotes={setReconcileNotes}
        onConfirmReconcile={handleConfirmReconcile}
        onClose={() => setReconcileRiderModal(null)}
      />

      <OnboardRiderSheet
        isOpen={isAddRiderOpen}
        onClose={() => setIsAddRiderOpen(false)}
        onAddRider={(data: any) => addRider(data)}
      />

      <DailyClosingSheet
        isOpen={isDailyClosingOpen}
        onClose={() => setIsDailyClosingOpen(false)}
        onExecuteClosing={() => {
          executeDailyClosing('Lead Dispatcher', 'Closed cleanly with all receipts matched');
          setIsDailyClosingOpen(false);
        }}
      />
    </div>
  );
};
