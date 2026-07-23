import React, { useState, useMemo } from 'react';
import { useLogisticsStore } from '../../store/useLogisticsStore';
import { useLocationStore } from '../../features/location/stores/locationStore';
import { LocationManagementModal } from '../../features/location/components/LocationManagementModal';
import { LocationManagementView } from '../../features/location/components/LocationManagementView';
import { RiderEarningsManagement } from './RiderEarningsManagement';
import { CustomSelect, CustomSelectOption } from '../common/CustomSelect';
import { AppSelect } from '../common/AppSelect';
import {
  Delivery,
  Rider,
  BonusRule,
  CodReconciliation,
  PaymentModel,
  RiderStatus,
  TransactionType,
} from '../../types';
import { DeliveryDetailModal } from '../common/DeliveryDetailModal';
import { ReferenceBadge } from '../common/ReferenceBadge';
import { formatReference } from '../../utils/reference';
import {
  AppInput,
  AppPhoneInput,
  AppCurrencyInput,
  AppSearchInput,
  AppTextArea,
} from '../inputs';
import {
  ShieldCheck,
  Package,
  Bike,
  Banknote,
  Award,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  Search,
  UserPlus,
  DollarSign,
  TrendingUp,
  RotateCcw,
  Eye,
  FileCheck2,
  SlidersHorizontal,
  ChevronRight,
  Sparkles,
  Users,
  Check,
  X,
  Lock,
  MapPin,
} from 'lucide-react';

export const DispatcherPortal: React.FC = () => {
  const {
    deliveries,
    riders,
    shops,
    bonusRules,
    codReconciliations,
    dailyClosing,
    markReadyForDispatch,
    assignDeliveryToRider,
    reassignDelivery,
    confirmReturnParcel,
    processCodReconciliation,
    addRider,
    updateRider,
    toggleRiderStatus,
    adjustRiderWallet,
    toggleBonusRule,
    addBonusRule,
    updateBonusRule,
    triggerRiderBonus,
    executeDailyClosing,
  } = useLogisticsStore();

  const { negotiations } = useLocationStore();
  const pendingLocationRequests = negotiations.filter(
    (n) => n.status === 'AWAITING_APPROVAL'
  ).length;

  const [activeTab, setActiveTab] = useState<
    'OVERVIEW' | 'DELIVERIES' | 'LOCATION_PRICING' | 'RIDERS' | 'RIDER_EARNINGS' | 'COD_RECON' | 'BONUSES' | 'DAILY_CLOSING'
  >('OVERVIEW');

  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

  // Modals state
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(
    null
  );
  const [assignModalDelivery, setAssignModalDelivery] =
    useState<Delivery | null>(null);
  const [selectedRiderIdForAssign, setSelectedRiderIdForAssign] =
    useState<string>('');

  // Register Rider Modal
  const [isRegisterRiderOpen, setIsRegisterRiderOpen] = useState(false);
  const [newRiderName, setNewRiderName] = useState('');
  const [newRiderPhone, setNewRiderPhone] = useState('');
  const [newRiderPaymentModel, setNewRiderPaymentModel] =
    useState<PaymentModel>('COMMISSION');
  const [newRiderCommissionRate, setNewRiderCommissionRate] =
    useState<number>(20);
  const [newRiderMonthlySalary, setNewRiderMonthlySalary] =
    useState<number>(25000);

  // Wallet Adjustment Modal
  const [adjustWalletRider, setAdjustWalletRider] = useState<Rider | null>(
    null
  );
  const [adjType, setAdjType] = useState<TransactionType>('BONUS');
  const [adjAmount, setAdjAmount] = useState<number>(500);
  const [adjDescription, setAdjDescription] = useState<string>('');

  // COD Reconciliation Modal
  const [reconcileModalItem, setReconcileModalItem] =
    useState<CodReconciliation | null>(null);
  const [cashHandedOver, setCashHandedOver] = useState<number>(0);
  const [reconcileNotes, setReconcileNotes] = useState<string>('');

  // Daily Closing Modal & Form
  const [closingNotes, setClosingNotes] = useState('');
  const [acknowledgeDiscrepancies, setAcknowledgeDiscrepancies] =
    useState(false);

  // New Bonus Rule Modal
  const [isAddBonusOpen, setIsAddBonusOpen] = useState(false);
  const [bonusTitle, setBonusTitle] = useState('');
  const [bonusDesc, setBonusDesc] = useState('');
  const [bonusTrigger, setBonusTrigger] = useState<
    BonusRule['triggerCondition']
  >('DELIVERIES_THRESHOLD');
  const [bonusAmountVal, setBonusAmountVal] = useState<number>(500);

  // Filter & Search
  const [deliverySearch, setDeliverySearch] = useState('');
  const [deliveryFilterStatus, setDeliveryFilterStatus] = useState('ALL');

  // Dashboard Aggregates
  const totalDeliveriesToday = deliveries.length;
  const pendingDeliveries = deliveries.filter(
    (d) => d.status === 'NEW_REQUEST' || d.status === 'READY_FOR_DISPATCH'
  ).length;
  const completedDeliveries = deliveries.filter(
    (d) => d.status === 'DELIVERED'
  ).length;
  const failedDeliveries = deliveries.filter(
    (d) => d.status === 'FAILED'
  ).length;
  const activeRidersCount = riders.filter((r) => r.status === 'ACTIVE').length;
  const todayRevenue = deliveries
    .filter((d) => d.status === 'DELIVERED')
    .reduce((sum, d) => sum + d.deliveryCharge, 0);

  const pendingCodReconciliations = codReconciliations.filter(
    (c) => c.status === 'PENDING'
  );

  const openAssignModal = (delivery: Delivery) => {
    setAssignModalDelivery(delivery);
    const available = riders.find(
      (r) => r.status === 'ACTIVE' && r.availability === 'AVAILABLE'
    );
    setSelectedRiderIdForAssign(available?.id || riders[0]?.id || '');
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignModalDelivery || !selectedRiderIdForAssign) return;

    if (assignModalDelivery.assignedRiderId) {
      reassignDelivery(assignModalDelivery.id, selectedRiderIdForAssign);
    } else {
      assignDeliveryToRider(assignModalDelivery.id, selectedRiderIdForAssign);
    }

    setAssignModalDelivery(null);
  };

  const handleRegisterRiderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRiderName.trim() || !newRiderPhone.trim()) return;

    addRider({
      name: newRiderName.trim(),
      phone: newRiderPhone.trim(),
      status: 'ACTIVE',
      availability: 'AVAILABLE',
      paymentModel: newRiderPaymentModel,
      commissionRate:
        newRiderPaymentModel === 'COMMISSION'
          ? Number(newRiderCommissionRate)
          : undefined,
      monthlySalary:
        newRiderPaymentModel === 'SALARY'
          ? Number(newRiderMonthlySalary)
          : undefined,
      dailySalaryReserve:
        newRiderPaymentModel === 'SALARY'
          ? Math.round(Number(newRiderMonthlySalary) / 30)
          : undefined,
    });

    setNewRiderName('');
    setNewRiderPhone('');
    setIsRegisterRiderOpen(false);
  };

  const handleAdjustWalletSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustWalletRider || !adjDescription.trim()) return;

    adjustRiderWallet(
      adjustWalletRider.id,
      adjType,
      Number(adjAmount),
      adjDescription.trim()
    );

    setAdjustWalletRider(null);
    setAdjDescription('');
  };

  const openReconcileModal = (rec: CodReconciliation) => {
    setReconcileModalItem(rec);
    setCashHandedOver(rec.expectedAmount);
    setReconcileNotes('');
  };

  const handleReconcileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reconcileModalItem) return;

    processCodReconciliation(
      reconcileModalItem.id,
      Number(cashHandedOver),
      reconcileNotes.trim() || undefined
    );

    setReconcileModalItem(null);
  };

  const handleAddBonusRuleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bonusTitle.trim()) return;

    addBonusRule({
      title: bonusTitle.trim(),
      description: bonusDesc.trim() || 'Custom dispatch incentive rule',
      triggerCondition: bonusTrigger,
      bonusAmount: Number(bonusAmountVal),
      isEnabled: true,
    });

    setBonusTitle('');
    setBonusDesc('');
    setIsAddBonusOpen(false);
  };

  const filteredDeliveriesList = deliveries.filter((d) => {
    const matchesFilter =
      deliveryFilterStatus === 'ALL' || d.status === deliveryFilterStatus;
    const refNo = d.referenceNo || formatReference('DLV', d.id, d.createdAt);
    const query = deliverySearch.toLowerCase();
    const matchesSearch =
      refNo.toLowerCase().includes(query) ||
      d.id.toLowerCase().includes(query) ||
      d.shopName.toLowerCase().includes(query) ||
      d.customerName.toLowerCase().includes(query) ||
      d.destination.toLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Dispatcher Center Navigation Tabs */}
      <div className="bg-slate-900 rounded-2xl p-2 border border-slate-800 shadow-md flex items-center gap-1.5 overflow-x-auto text-xs font-bold text-white">
        <button
          onClick={() => setActiveTab('OVERVIEW')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer whitespace-nowrap ${
            activeTab === 'OVERVIEW'
              ? 'bg-lime-400 text-slate-950 font-black shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Operational Overview</span>
        </button>

        <button
          onClick={() => setActiveTab('DELIVERIES')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer whitespace-nowrap ${
            activeTab === 'DELIVERIES'
              ? 'bg-lime-400 text-slate-950 font-black shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Deliveries Pipeline</span>
          {pendingDeliveries > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-500 text-slate-950">
              {pendingDeliveries}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('LOCATION_PRICING')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer whitespace-nowrap ${
            activeTab === 'LOCATION_PRICING'
              ? 'bg-lime-400 text-slate-950 font-black shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Locations & Prices</span>
          {pendingLocationRequests > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-400 text-slate-950 font-black">
              {pendingLocationRequests}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('RIDERS')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer whitespace-nowrap ${
            activeTab === 'RIDERS'
              ? 'bg-lime-400 text-slate-950 font-black shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Bike className="w-4 h-4" />
          <span>Rider Roster</span>
        </button>

        <button
          onClick={() => setActiveTab('RIDER_EARNINGS')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer whitespace-nowrap ${
            activeTab === 'RIDER_EARNINGS'
              ? 'bg-lime-400 text-slate-950 font-black shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>💰 Rider Earnings</span>
        </button>

        <button
          onClick={() => setActiveTab('COD_RECON')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer whitespace-nowrap ${
            activeTab === 'COD_RECON'
              ? 'bg-lime-400 text-slate-950 font-black shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Banknote className="w-4 h-4" />
          <span>COD Reconciliation</span>
          {pendingCodReconciliations.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-500 text-slate-950 font-black">
              {pendingCodReconciliations.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('BONUSES')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer whitespace-nowrap ${
            activeTab === 'BONUSES'
              ? 'bg-lime-400 text-slate-950 font-black shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Bonus Rules</span>
        </button>

        <button
          onClick={() => setActiveTab('DAILY_CLOSING')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer whitespace-nowrap ${
            activeTab === 'DAILY_CLOSING'
              ? 'bg-lime-400 text-slate-950 font-black shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Lock className="w-4 h-4" />
          <span>Daily Closing</span>
        </button>
      </div>

      {/* Location & Pricing Modal (if triggered via popup) */}
      <LocationManagementModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
      />

      {/* LOCATION & PRICING TAB CONTENT */}
      {activeTab === 'LOCATION_PRICING' && (
        <LocationManagementView />
      )}

      {/* TAB 1: OPERATIONAL OVERVIEW */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-6">
          {/* Dashboard Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
              <p className="text-[11px] font-bold text-slate-400 uppercase">
                Total Today
              </p>
              <p className="text-2xl font-black text-slate-900 mt-1">
                {totalDeliveriesToday}
              </p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
              <p className="text-[11px] font-bold text-amber-600 uppercase">
                Pending
              </p>
              <p className="text-2xl font-black text-amber-600 mt-1">
                {pendingDeliveries}
              </p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
              <p className="text-[11px] font-bold text-emerald-600 uppercase">
                Completed
              </p>
              <p className="text-2xl font-black text-emerald-600 mt-1">
                {completedDeliveries}
              </p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
              <p className="text-[11px] font-bold text-rose-600 uppercase">
                Failed
              </p>
              <p className="text-2xl font-black text-rose-600 mt-1">
                {failedDeliveries}
              </p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
              <p className="text-[11px] font-bold text-blue-600 uppercase">
                Active Riders
              </p>
              <p className="text-2xl font-black text-blue-600 mt-1">
                {activeRidersCount}
              </p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
              <p className="text-[11px] font-bold text-lime-700 uppercase">
                Today Revenue
              </p>
              <p className="text-lg font-black text-slate-900 mt-1">
                KES {todayRevenue.toLocaleString()}
              </p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
              <p className="text-[11px] font-bold text-purple-600 uppercase">
                COD Awaiting
              </p>
              <p className="text-2xl font-black text-purple-600 mt-1">
                {pendingCodReconciliations.length}
              </p>
            </div>
          </div>

          {/* Location & Pricing Engine Banner */}
          <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 shadow-md text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-lime-400 text-slate-950 flex items-center justify-center font-black shadow-lg shadow-lime-400/20 shrink-0">
                <MapPin className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-extrabold text-white text-base">
                    Locations & Delivery Pricing Matrix
                  </h3>
                  <span className="px-2 py-0.5 rounded-md bg-lime-400/20 text-lime-400 text-[10px] font-black uppercase">
                    Dispatcher Pricing Engine
                  </span>
                  {pendingLocationRequests > 0 && (
                    <span className="px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 text-[10px] font-black uppercase animate-pulse">
                      {pendingLocationRequests} Pending Shop Requests
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400">
                  Dispatchers define standardized delivery locations & official fees. Shops automatically retrieve rates when creating orders.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setActiveTab('LOCATION_PRICING')}
                className="px-4 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-black text-xs transition cursor-pointer flex items-center gap-2 shadow-md"
              >
                <MapPin className="w-4 h-4" />
                Manage Locations & Prices
              </button>
            </div>
          </div>

          {/* Quick Operations Center Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Left: New Unassigned Requests */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 md:col-span-2">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                  <Package className="w-5 h-5 text-amber-500" />
                  Immediate Dispatch Action Required
                </h3>
                <button
                  onClick={() => setActiveTab('DELIVERIES')}
                  className="text-xs text-slate-600 hover:text-slate-900 font-bold flex items-center gap-1"
                >
                  View All ({deliveries.length}) <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {deliveries.filter(
                (d) => d.status === 'NEW_REQUEST' || d.status === 'READY_FOR_DISPATCH'
              ).length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs font-medium border border-dashed border-slate-200 rounded-xl">
                  No deliveries currently requiring immediate dispatch assignment.
                </div>
              ) : (
                <div className="space-y-3">
                  {deliveries
                    .filter(
                      (d) =>
                        d.status === 'NEW_REQUEST' ||
                        d.status === 'READY_FOR_DISPATCH'
                    )
                    .slice(0, 4)
                    .map((delivery) => (
                      <div
                        key={delivery.id}
                        className="p-3.5 rounded-xl border border-slate-200 hover:border-slate-300 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs bg-slate-50/50"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <ReferenceBadge
                              referenceNo={
                                delivery.referenceNo ||
                                formatReference('DLV', delivery.id, delivery.createdAt)
                              }
                              size="sm"
                            />
                            <span className="text-slate-400">•</span>
                            <span className="font-bold text-slate-700">
                              {delivery.shopName}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                delivery.status === 'NEW_REQUEST'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-blue-100 text-blue-800'
                              }`}
                            >
                              {delivery.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                          <p className="text-slate-600 mt-1">
                            To:{' '}
                            <span className="font-semibold text-slate-900">
                              {delivery.customerName}
                            </span>{' '}
                            ({delivery.destination})
                          </p>
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                          {delivery.status === 'NEW_REQUEST' && (
                            <button
                              onClick={() => markReadyForDispatch(delivery.id)}
                              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition cursor-pointer"
                            >
                              Verify Parcel
                            </button>
                          )}
                          {delivery.status === 'READY_FOR_DISPATCH' && (
                            <button
                              onClick={() => openAssignModal(delivery)}
                              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-lime-400 font-extrabold text-xs transition cursor-pointer"
                            >
                              Assign Rider
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Right: Rider Availability Quick Panel */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                  <Bike className="w-5 h-5 text-blue-600" />
                  Riders Status
                </h3>
                <button
                  onClick={() => setIsRegisterRiderOpen(true)}
                  className="p-1.5 rounded-lg bg-slate-900 text-lime-400 hover:bg-slate-800 transition"
                  title="Register Rider"
                >
                  <UserPlus className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5">
                {riders.map((rider) => (
                  <div
                    key={rider.id}
                    className="p-3 rounded-xl border border-slate-100 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{rider.name}</p>
                      <p className="text-[11px] text-slate-400">
                        {rider.paymentModel === 'COMMISSION'
                          ? `${rider.commissionRate}% Comm.`
                          : 'Monthly Salary'}
                      </p>
                    </div>

                    <div className="text-right space-y-0.5">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          rider.availability === 'AVAILABLE'
                            ? 'bg-emerald-100 text-emerald-800'
                            : rider.availability === 'BUSY'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {rider.availability}
                      </span>
                      <p className="text-[10px] text-slate-500 font-medium">
                        {rider.completedToday} deliv. today
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DELIVERIES PIPELINE */}
      {activeTab === 'DELIVERIES' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Delivery Operations Pipeline
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Receive, verify, assign riders, and monitor active deliveries
              </p>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="w-full sm:w-64">
                <AppSearchInput
                  placeholder="Search DLV-..., shop, customer..."
                  value={deliverySearch}
                  onChange={(e) => setDeliverySearch(e.target.value)}
                  onClear={() => setDeliverySearch('')}
                  variant="outlined"
                />
              </div>

              <div className="w-48">
                <CustomSelect<string>
                  options={[
                    { value: 'ALL', label: 'All Statuses' },
                    { value: 'NEW_REQUEST', label: 'New Request', badge: { text: 'New', variant: 'warning' } },
                    { value: 'READY_FOR_DISPATCH', label: 'Ready for Dispatch', badge: { text: 'Ready', variant: 'info' } },
                    { value: 'ASSIGNED', label: 'Assigned' },
                    { value: 'IN_PROGRESS', label: 'In Progress' },
                    { value: 'DELIVERED', label: 'Delivered', badge: { text: 'Delivered', variant: 'success' } },
                    { value: 'FAILED', label: 'Failed', badge: { text: 'Failed', variant: 'rose' } },
                    { value: 'RETURNED', label: 'Returned' },
                  ]}
                  value={deliveryFilterStatus}
                  onChange={(val) => setDeliveryFilterStatus(val)}
                  isSearchable={false}
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 uppercase text-[11px] font-bold tracking-wider border-b border-slate-200">
                  <th className="py-3 px-4">Delivery ID</th>
                  <th className="py-3 px-4">Shop</th>
                  <th className="py-3 px-4">Customer & Destination</th>
                  <th className="py-3 px-4">Type / Charge</th>
                  <th className="py-3 px-4">COD Amount</th>
                  <th className="py-3 px-4">Assigned Rider</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Dispatch Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                {filteredDeliveriesList.map((delivery) => (
                  <tr key={delivery.id} className="hover:bg-slate-50 transition">
                    <td className="py-3.5 px-4 font-black text-slate-900">
                      <ReferenceBadge
                        referenceNo={
                          delivery.referenceNo ||
                          formatReference('DLV', delivery.id, delivery.createdAt)
                        }
                        size="sm"
                      />
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {delivery.shopName}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{delivery.customerName}</p>
                      <p className="text-[11px] text-slate-500">{delivery.destination}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span>
                        {delivery.deliveryType === 'WITHIN_CBD' ? 'CBD' : 'Outside CBD'}
                      </span>
                      <span className="block font-bold text-lime-700">
                        KES {delivery.deliveryCharge}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold">
                      {delivery.paymentType === 'COD' ? (
                        <span className="text-amber-600 font-extrabold">
                          KES {delivery.codAmount.toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-slate-400">Prepaid</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-bold">
                      {delivery.assignedRiderName || (
                        <span className="text-slate-400 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                          delivery.status === 'NEW_REQUEST'
                            ? 'bg-amber-100 text-amber-800'
                            : delivery.status === 'READY_FOR_DISPATCH'
                            ? 'bg-blue-100 text-blue-800'
                            : delivery.status === 'ASSIGNED'
                            ? 'bg-indigo-100 text-indigo-800'
                            : delivery.status === 'IN_PROGRESS'
                            ? 'bg-purple-100 text-purple-800'
                            : delivery.status === 'DELIVERED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : delivery.status === 'FAILED'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {delivery.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1.5">
                      <button
                        onClick={() => setSelectedDelivery(delivery)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-xs"
                      >
                        Details
                      </button>

                      {delivery.status === 'NEW_REQUEST' && (
                        <button
                          onClick={() => markReadyForDispatch(delivery.id)}
                          className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs cursor-pointer"
                        >
                          Verify Parcel
                        </button>
                      )}

                      {(delivery.status === 'READY_FOR_DISPATCH' ||
                        delivery.status === 'ASSIGNED' ||
                        delivery.status === 'IN_PROGRESS') && (
                        <button
                          onClick={() => openAssignModal(delivery)}
                          className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-lime-400 font-extrabold text-xs cursor-pointer"
                        >
                          {delivery.assignedRiderId ? 'Reassign' : 'Assign Rider'}
                        </button>
                      )}

                      {delivery.status === 'FAILED' && (
                        <button
                          onClick={() => confirmReturnParcel(delivery.id)}
                          className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs cursor-pointer"
                        >
                          Confirm Return
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: RIDER ROSTER & MANAGEMENT */}
      {activeTab === 'RIDERS' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Rider Operations & Fleet Roster
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Register riders, manage payment models (Monthly Salary vs 15-30% Commission), and track wallet balances
              </p>
            </div>

            <button
              onClick={() => setIsRegisterRiderOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-lime-400 font-extrabold text-xs flex items-center gap-2 transition shadow-md cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Register New Rider</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {riders.map((rider) => (
              <div
                key={rider.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
              >
                <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 text-lime-400 flex items-center justify-center font-black">
                      <Bike className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-slate-900 text-base">
                          {rider.name}
                        </h3>
                        <span
                          className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                            rider.status === 'ACTIVE'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {rider.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{rider.phone}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleRiderStatus(rider.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                      rider.status === 'ACTIVE'
                        ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    }`}
                  >
                    {rider.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                  </button>
                </div>

                {/* Financial & Performance Info */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <p className="text-slate-400 text-[10px] uppercase font-bold">
                      PAYMENT MODEL
                    </p>
                    <p className="font-black text-slate-900">
                      {rider.paymentModel === 'COMMISSION'
                        ? `${rider.commissionRate}% Commission`
                        : `Salary: KES ${rider.monthlySalary?.toLocaleString()}`}
                    </p>
                    <div className="flex items-center gap-1.5 mt-2">
                      <span className="text-[10px] font-bold text-slate-500 whitespace-nowrap">
                        Edit Model:
                      </span>
                      <div className="w-40">
                        <AppSelect
                          options={[
                            { value: '15', label: '15% Commission' },
                            { value: '18', label: '18% Commission' },
                            { value: '20', label: '20% Commission' },
                            { value: '25', label: '25% Commission' },
                            { value: '30', label: '30% Commission' },
                            { value: 'SALARY', label: 'Monthly Salary' },
                          ]}
                          value={
                            rider.paymentModel === 'COMMISSION'
                              ? String(rider.commissionRate)
                              : 'SALARY'
                          }
                          onChange={(val) => {
                            const v = String(val);
                            if (v === 'SALARY') {
                              updateRider(rider.id, {
                                paymentModel: 'SALARY',
                                monthlySalary: 25000,
                              });
                            } else {
                              updateRider(rider.id, {
                                paymentModel: 'COMMISSION',
                                commissionRate: Number(v),
                              });
                            }
                          }}
                          isSearchable={false}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <p className="text-slate-400 text-[10px] uppercase font-bold">
                      WALLET & CASH HELD
                    </p>
                    <p className="font-black text-lime-700">
                      Bal: KES {rider.walletBalance.toLocaleString()}
                    </p>
                    <p className="text-amber-700 font-bold text-[11px]">
                      Pouch: KES {rider.pendingCodCash.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <span className="text-xs font-bold text-slate-500">
                    Today: {rider.completedToday} completed / {rider.failedToday} failed
                  </span>

                  <button
                    onClick={() => setAdjustWalletRider(rider)}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-lime-400 font-bold text-xs flex items-center gap-1.5 hover:bg-slate-800 transition cursor-pointer"
                  >
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>Adjust Wallet</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: COD RECONCILIATION */}
      {activeTab === 'COD_RECON' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              COD Cash Reconciliation Board
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Verify physical cash returned by riders against expected delivery totals. Detect shortages or overages.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 uppercase text-[11px] font-bold tracking-wider border-b border-slate-200">
                  <th className="py-3 px-4">Delivery ID</th>
                  <th className="py-3 px-4">Rider Name</th>
                  <th className="py-3 px-4">Shop & Customer</th>
                  <th className="py-3 px-4">Expected COD</th>
                  <th className="py-3 px-4">Collected Cash</th>
                  <th className="py-3 px-4">Difference</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                {codReconciliations.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition">
                    <td className="py-3.5 px-4 font-black text-slate-900">
                      <ReferenceBadge
                        referenceNo={
                          item.referenceNo ||
                          formatReference('DLV', item.deliveryId)
                        }
                        size="sm"
                      />
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {item.riderName}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{item.customerName}</p>
                      <p className="text-[11px] text-slate-500">{item.shopName}</p>
                    </td>
                    <td className="py-3.5 px-4 font-black text-amber-700">
                      KES {item.expectedAmount.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 font-black text-slate-900">
                      KES {item.collectedAmount.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4">
                      {item.difference === 0 ? (
                        <span className="text-slate-400 font-bold">KES 0</span>
                      ) : item.difference < 0 ? (
                        <span className="font-black text-rose-600">
                          -KES {Math.abs(item.difference).toLocaleString()} (Shortage)
                        </span>
                      ) : (
                        <span className="font-black text-emerald-600">
                          +KES {item.difference.toLocaleString()} (Overage)
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                          item.status === 'RECONCILED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : item.status === 'SHORTAGE'
                            ? 'bg-rose-100 text-rose-800'
                            : item.status === 'OVERAGE'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {item.status === 'PENDING' ? (
                        <button
                          onClick={() => openReconcileModal(item)}
                          className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-lime-400 font-extrabold text-xs cursor-pointer shadow-sm"
                        >
                          Confirm Cash
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400 font-medium">
                          Reconciled
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: BONUS RULES & INCENTIVES */}
      {activeTab === 'BONUSES' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Bonus & Incentive Rules
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure automated and manual bonus rules for rider volume, attendance, or rainy days.
              </p>
            </div>

            <button
              onClick={() => setIsAddBonusOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-lime-400 font-extrabold text-xs flex items-center gap-2 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Bonus Rule</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bonusRules.map((rule) => (
              <div
                key={rule.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center font-black">
                      <Award className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-base">
                        {rule.title}
                      </h3>
                      <span className="text-xs font-black text-lime-700 bg-lime-100 px-2 py-0.5 rounded mt-0.5 inline-block">
                        KES {rule.bonusAmount.toLocaleString()} Bonus
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleBonusRule(rule.id)}
                    className={`px-3 py-1 rounded-full text-xs font-extrabold transition cursor-pointer ${
                      rule.isEnabled
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {rule.isEnabled ? 'Enabled' : 'Disabled'}
                  </button>
                </div>

                <p className="text-xs text-slate-600">{rule.description}</p>

                {/* Award Bonus to Rider CTA */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 font-medium">
                    Condition: {rule.triggerCondition}
                  </span>

                  <div className="w-56">
                    <AppSelect
                      placeholder="Trigger Award for Rider..."
                      options={riders
                        .filter((r) => r.status === 'ACTIVE')
                        .map((r) => ({ value: r.id, label: r.name }))}
                      onChange={(val) => {
                        if (val) {
                          triggerRiderBonus(String(val), rule.id);
                          alert(`Awarded KES ${rule.bonusAmount} bonus to rider!`);
                        }
                      }}
                      isSearchable={true}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* RIDER EARNINGS MODULE */}
      {activeTab === 'RIDER_EARNINGS' && <RiderEarningsManagement />}

      {/* TAB 6: DAILY CLOSING */}
      {activeTab === 'DAILY_CLOSING' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <Lock className="w-5 h-5 text-slate-900" />
                End of Day Operations Closing
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Verify end-of-day balances, confirm returned parcels, reconcile cash, and finalize rider earnings.
              </p>
            </div>

            {dailyClosing.isClosed ? (
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-xs flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Workday Finalized & Closed
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-extrabold text-xs">
                Workday In Progress
              </span>
            )}
          </div>

          {/* Audit Verification Checklist */}
          <div className="space-y-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <h3 className="font-extrabold text-slate-900 text-sm">
              Daily Operations Verification Checklist
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="flex items-center gap-2.5 p-3 bg-white rounded-lg border border-slate-200">
                <FileCheck2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <p className="font-bold text-slate-900">
                    {completedDeliveries} Completed / {failedDeliveries} Failed
                  </p>
                  <p className="text-slate-500 text-[11px]">Deliveries fulfilled today</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-3 bg-white rounded-lg border border-slate-200">
                <Banknote className="w-5 h-5 text-lime-600 shrink-0" />
                <div>
                  <p className="font-bold text-slate-900">
                    {pendingCodReconciliations.length === 0
                      ? 'All COD Cash Reconciled'
                      : `${pendingCodReconciliations.length} Unreconciled COD Cash Items`}
                  </p>
                  <p className="text-slate-500 text-[11px]">Dispatch safe cash tally</p>
                </div>
              </div>
            </div>
          </div>

          {/* Summary Financial Table */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="p-4 bg-slate-900 text-white rounded-xl">
              <p className="text-slate-400">Total Delivery Charges</p>
              <p className="text-xl font-black text-lime-400 mt-1">
                KES {todayRevenue.toLocaleString()}
              </p>
            </div>

            <div className="p-4 bg-slate-900 text-white rounded-xl">
              <p className="text-slate-400">Total COD Expected</p>
              <p className="text-xl font-black text-amber-400 mt-1">
                KES{' '}
                {deliveries
                  .filter((d) => d.status === 'DELIVERED' && d.paymentType === 'COD')
                  .reduce((sum, d) => sum + d.codAmount, 0)
                  .toLocaleString()}
              </p>
            </div>

            <div className="p-4 bg-slate-900 text-white rounded-xl">
              <p className="text-slate-400">Rider Commissions Today</p>
              <p className="text-xl font-black text-white mt-1">
                KES{' '}
                {riders
                  .reduce((sum, r) => sum + r.commissionEarnedToday, 0)
                  .toLocaleString()}
              </p>
            </div>

            <div className="p-4 bg-slate-900 text-white rounded-xl">
              <p className="text-slate-400">Rider Bonuses Today</p>
              <p className="text-xl font-black text-purple-400 mt-1">
                KES{' '}
                {riders
                  .reduce((sum, r) => sum + r.bonusesEarnedToday, 0)
                  .toLocaleString()}
              </p>
            </div>
          </div>

          {/* Closing Trigger Controls */}
          {!dailyClosing.isClosed ? (
            <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-4">
              <h3 className="font-extrabold text-sm text-lime-400">
                Execute Final Workday Closing
              </h3>

              {pendingCodReconciliations.length > 0 && (
                <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-xs space-y-2">
                  <p className="font-bold">
                    Warning: You have {pendingCodReconciliations.length} unreconciled COD collections.
                  </p>
                  <label className="flex items-center gap-2 font-semibold text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acknowledgeDiscrepancies}
                      onChange={(e) => setAcknowledgeDiscrepancies(e.target.checked)}
                      className="w-4 h-4 accent-lime-400"
                    />
                    <span>
                      I acknowledge these unreconciled cash items and wish to finalize the day.
                    </span>
                  </label>
                </div>
              )}

              <AppTextArea
                label="Daily Closing Notes / Summary Comments"
                rows={2}
                placeholder="e.g. Smooth shift. All 6 deliveries accounted for."
                value={closingNotes}
                onChange={(e) => setClosingNotes(e.target.value)}
                variant="outlined"
              />

              <button
                onClick={() => {
                  if (
                    pendingCodReconciliations.length > 0 &&
                    !acknowledgeDiscrepancies
                  ) {
                    alert(
                      'Please acknowledge unreconciled COD cash before closing the day.'
                    );
                    return;
                  }
                  executeDailyClosing(closingNotes, acknowledgeDiscrepancies);
                  alert('Workday successfully closed and finalized!');
                }}
                className="w-full py-3 rounded-xl bg-lime-400 hover:bg-lime-500 text-slate-950 font-black text-sm transition shadow-lg cursor-pointer"
              >
                Finalize & Close Day Operations
              </button>
            </div>
          ) : (
            <div className="p-5 bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-900 space-y-2 text-xs">
              <p className="font-bold text-sm">
                Workday closed on {dailyClosing.closedAt ? new Date(dailyClosing.closedAt).toLocaleString() : ''}
              </p>
              <p>Notes: {dailyClosing.notes || 'No closing notes logged.'}</p>
            </div>
          )}
        </div>
      )}

      {/* Assign Rider Modal */}
      {assignModalDelivery && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <h3 className="font-extrabold text-base">
                Assign Rider to {assignModalDelivery.id}
              </h3>
              <button
                onClick={() => setAssignModalDelivery(null)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAssignSubmit} className="p-6 space-y-4">
              <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
                <p className="font-bold text-slate-900">
                  Customer: {assignModalDelivery.customerName}
                </p>
                <p className="text-slate-600">To: {assignModalDelivery.destination}</p>
              </div>

              <div>
                <AppSelect
                  label="Select Available Rider"
                  options={riders
                    .filter((r) => r.status === 'ACTIVE')
                    .map((r) => ({
                      value: r.id,
                      label: r.name,
                      description: `Status: ${r.availability} • ${r.completedToday} completed today`,
                    }))}
                  value={selectedRiderIdForAssign}
                  onChange={(val) => setSelectedRiderIdForAssign(String(val))}
                  placeholder="Choose rider..."
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAssignModalDelivery(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-lime-400 font-extrabold text-xs transition cursor-pointer"
                >
                  Confirm Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Register Rider Modal */}
      {isRegisterRiderOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <h3 className="font-extrabold text-base">Register New Rider</h3>
              <button
                onClick={() => setIsRegisterRiderOpen(false)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRegisterRiderSubmit} className="p-6 space-y-4">
              <AppInput
                label="Rider Full Name"
                required
                placeholder="e.g. Kiprono Moses"
                value={newRiderName}
                onChange={(e) => setNewRiderName(e.target.value)}
                variant="outlined"
              />

              <AppPhoneInput
                label="Phone Number"
                required
                placeholder="e.g. +254 711 223 344"
                value={newRiderPhone}
                onChange={(e) => setNewRiderPhone(e.target.value)}
                variant="outlined"
              />

              <div>
                <AppSelect
                  label="Payment Model"
                  options={[
                    { value: 'COMMISSION', label: 'Commission Percentage' },
                    { value: 'SALARY', label: 'Monthly Salary' },
                  ]}
                  value={newRiderPaymentModel}
                  onChange={(val) => setNewRiderPaymentModel(val as PaymentModel)}
                  isSearchable={false}
                />
              </div>

              {newRiderPaymentModel === 'COMMISSION' ? (
                <div>
                  <AppSelect
                    label="Commission Rate (%)"
                    options={[
                      { value: 15, label: '15%' },
                      { value: 18, label: '18%' },
                      { value: 20, label: '20%' },
                      { value: 25, label: '25%' },
                      { value: 30, label: '30%' },
                    ]}
                    value={newRiderCommissionRate}
                    onChange={(val) => setNewRiderCommissionRate(Number(val))}
                    isSearchable={false}
                  />
                </div>
              ) : (
                <AppCurrencyInput
                  label="Monthly Salary Amount (KES)"
                  value={newRiderMonthlySalary}
                  onChange={(e) =>
                    setNewRiderMonthlySalary(Number(e.target.value))
                  }
                  variant="outlined"
                />
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRegisterRiderOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-lime-400 font-extrabold text-xs transition cursor-pointer"
                >
                  Register Rider
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Adjust Wallet Modal */}
      {adjustWalletRider && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <h3 className="font-extrabold text-base">
                Adjust Wallet: {adjustWalletRider.name}
              </h3>
              <button
                onClick={() => setAdjustWalletRider(null)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAdjustWalletSubmit} className="p-6 space-y-4">
              <div>
                <AppSelect
                  label="Adjustment Type"
                  options={[
                    { value: 'BONUS', label: 'Bonus Credit (+)' },
                    { value: 'MANUAL_ADJUSTMENT', label: 'Manual Credit (+)' },
                    { value: 'WITHDRAWAL', label: 'Withdrawal / Payout (-)' },
                    { value: 'PENALTY', label: 'Penalty / Fine (-)' },
                  ]}
                  value={adjType}
                  onChange={(val) => setAdjType(val as TransactionType)}
                  isSearchable={false}
                />
              </div>

              <AppCurrencyInput
                label="Amount (KES)"
                required
                value={adjAmount}
                onChange={(e) => setAdjAmount(Number(e.target.value))}
                variant="outlined"
              />

              <AppInput
                label="Description / Audit Reason"
                required
                placeholder="e.g. Special dispatch incentive award"
                value={adjDescription}
                onChange={(e) => setAdjDescription(e.target.value)}
                variant="outlined"
              />

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAdjustWalletRider(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-lime-400 font-extrabold text-xs transition cursor-pointer"
                >
                  Apply Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reconcile COD Cash Modal */}
      {reconcileModalItem && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <h3 className="font-extrabold text-base">
                Confirm COD Cash Handoff
              </h3>
              <button
                onClick={() => setReconcileModalItem(null)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleReconcileSubmit} className="p-6 space-y-4">
              <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1 border border-slate-200">
                <p className="font-bold text-slate-900">
                  Rider: {reconcileModalItem.riderName}
                </p>
                <p className="text-slate-600">
                  Delivery: {reconcileModalItem.deliveryId} ({reconcileModalItem.shopName})
                </p>
                <p className="font-black text-amber-700">
                  Expected Cash: KES {reconcileModalItem.expectedAmount.toLocaleString()}
                </p>
              </div>

              <AppCurrencyInput
                label="Physical Cash Amount Handed Over (KES)"
                required
                value={cashHandedOver}
                onChange={(e) => setCashHandedOver(Number(e.target.value))}
                variant="outlined"
              />

              <AppInput
                label="Reconciliation Notes"
                placeholder="e.g. Cash counted & placed in central dispatch safe"
                value={reconcileNotes}
                onChange={(e) => setReconcileNotes(e.target.value)}
                variant="outlined"
              />

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReconcileModalItem(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-lime-400 font-extrabold text-xs transition cursor-pointer"
                >
                  Confirm Cash Received
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Bonus Rule Modal */}
      {isAddBonusOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <h3 className="font-extrabold text-base">Add New Bonus Rule</h3>
              <button
                onClick={() => setIsAddBonusOpen(false)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddBonusRuleSubmit} className="p-6 space-y-4">
              <AppInput
                label="Rule Title"
                required
                placeholder="e.g. Weekend Rush Bonus"
                value={bonusTitle}
                onChange={(e) => setBonusTitle(e.target.value)}
                variant="outlined"
              />

              <div>
                <AppSelect
                  label="Trigger Condition"
                  options={[
                    { value: 'DELIVERIES_THRESHOLD', label: 'Delivery Volume Threshold' },
                    { value: 'PERFECT_ATTENDANCE', label: 'Perfect Attendance' },
                    { value: 'RAINY_DAY', label: 'Rainy Day Incentive' },
                    { value: 'HOLIDAY_WORK', label: 'Public Holiday Work' },
                  ]}
                  value={bonusTrigger}
                  onChange={(val) => setBonusTrigger(val as BonusRule['triggerCondition'])}
                  isSearchable={false}
                />
              </div>

              <AppCurrencyInput
                label="Bonus Amount (KES)"
                required
                value={bonusAmountVal}
                onChange={(e) => setBonusAmountVal(Number(e.target.value))}
                variant="outlined"
              />

              <AppTextArea
                label="Description"
                rows={2}
                value={bonusDesc}
                onChange={(e) => setBonusDesc(e.target.value)}
                variant="outlined"
              />

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddBonusOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-lime-400 font-extrabold text-xs transition cursor-pointer"
                >
                  Create Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      <DeliveryDetailModal
        delivery={selectedDelivery}
        onClose={() => setSelectedDelivery(null)}
      />
    </div>
  );
};
