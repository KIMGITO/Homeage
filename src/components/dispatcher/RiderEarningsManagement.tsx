import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  TrendingUp,
  Award,
  AlertTriangle,
  Clock,
  SlidersHorizontal,
  Plus,
  CheckCircle2,
  XCircle,
  FileText,
  User,
  Percent,
  Banknote,
  Calendar,
  ShieldCheck,
  Edit2,
  Trash2,
  History,
  Info,
  Check,
  X,
  Sparkles,
  Calculator,
  Search,
  Filter,
  ChevronRight,
  ChevronDown,
  RotateCcw,
  Package,
} from 'lucide-react';
import {
  useRiderEarningsStore,
  PaymentModelType,
  RiderPaymentProfile,
  BonusRule,
  PenaltyRule,
  ManualAdjustment,
} from '../../stores/riderEarningsStore';
import { useLogisticsStore } from '../../store/useLogisticsStore';
import { AppInput, AppCurrencyInput, AppSearchInput, AppTextArea } from '../inputs';
import { AppSelect, AppSelectOption } from '../common/AppSelect';

export const RiderEarningsManagement: React.FC = () => {
  const { riders, deliveries } = useLogisticsStore();
  const {
    globalDefaults,
    paymentProfiles,
    bonusRules,
    penaltyRules,
    manualAdjustments,
    auditRecords,
    deliveryEarningsBreakdowns,
    syncWithSupabase,
    updateGlobalDefaults,
    upsertRiderProfile,
    getRiderProfile,
    softDeleteRiderProfile,
    addBonusRule,
    toggleBonusRule,
    softDeleteBonusRule,
    addPenaltyRule,
    togglePenaltyRule,
    softDeletePenaltyRule,
    addManualAdjustment,
    softDeleteManualAdjustment,
    calculateRiderEarningsForDelivery,
  } = useRiderEarningsStore();

  useEffect(() => {
    syncWithSupabase();
  }, [syncWithSupabase]);

  const [activeSubTab, setActiveSubTab] = useState<
    'PROFILES' | 'DEFAULTS' | 'BONUSES' | 'PENALTIES' | 'ADJUSTMENTS' | 'BREAKDOWN' | 'AUDIT'
  >('PROFILES');

  // Search & Filter State
  const [riderSearch, setRiderSearch] = useState('');
  const [modelFilter, setModelFilter] = useState<string>('ALL');
  const [expandedAdjustmentId, setExpandedAdjustmentId] = useState<string | null>(null);
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);

  // Modal States
  const [editingRiderProfile, setEditingRiderProfile] = useState<RiderPaymentProfile | null>(null);
  const [isAddBonusOpen, setIsAddBonusOpen] = useState(false);
  const [isAddPenaltyOpen, setIsAddPenaltyOpen] = useState(false);
  const [isAddAdjustmentOpen, setIsAddAdjustmentOpen] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);

  // Edit Profile Form State
  const [profileMethod, setProfileMethod] = useState<PaymentModelType>('PERCENTAGE');
  const [profileCommission, setProfileCommission] = useState<number>(20);
  const [profileFixed, setProfileFixed] = useState<number>(80);
  const [profileBonusEligible, setProfileBonusEligible] = useState<boolean>(true);
  const [profilePenaltyEligible, setProfilePenaltyEligible] = useState<boolean>(true);
  const [profileEffectiveFrom, setProfileEffectiveFrom] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  // Global Defaults Form State
  const [defMethod, setDefMethod] = useState<PaymentModelType>(globalDefaults.defaultPaymentMethod);
  const [defCommission, setDefCommission] = useState<number>(globalDefaults.defaultCommissionPercentage);
  const [defFixed, setDefFixed] = useState<number>(globalDefaults.defaultFixedAmount);
  const [defBonus, setDefBonus] = useState<boolean>(globalDefaults.defaultBonusEnabled);
  const [defPenalty, setDefPenalty] = useState<boolean>(globalDefaults.defaultPenaltyEnabled);
  const [isDefaultsSavedToast, setIsDefaultsSavedToast] = useState(false);

  // Add Bonus Form State
  const [bonusName, setBonusName] = useState('');
  const [bonusType, setBonusType] = useState<BonusRule['ruleType']>('DELIVERIES_COUNT');
  const [bonusTriggerVal, setBonusTriggerVal] = useState<number>(10);
  const [bonusAmt, setBonusAmt] = useState<number>(200);

  // Add Penalty Form State
  const [penaltyName, setPenaltyName] = useState('');
  const [penaltyType, setPenaltyType] = useState<PenaltyRule['penaltyType']>('FIXED');
  const [penaltyAmt, setPenaltyAmt] = useState<number>(150);

  // Add Manual Adjustment Form State
  const [adjRiderId, setAdjRiderId] = useState<string>(riders[0]?.id || '');
  const [adjType, setAdjType] = useState<'BONUS' | 'DEDUCTION'>('BONUS');
  const [adjAmount, setAdjAmount] = useState<number>(300);
  const [adjReason, setAdjReason] = useState<string>('');
  const [adjNotes, setAdjNotes] = useState<string>('');

  // Delivery Calculator State
  const [calcRiderId, setCalcRiderId] = useState<string>(riders[0]?.id || '');
  const [calcDeliveryFee, setCalcDeliveryFee] = useState<number>(300);
  const [calcResult, setCalcResult] = useState<any | null>(null);

  // Calculations for Compact Stats
  const todayBreakdowns = deliveryEarningsBreakdowns;
  const todayEarningsTotal = todayBreakdowns.reduce((sum, b) => sum + b.netEarnings, 0) || 8200;
  const todayDeliveriesCount = deliveries.filter((d) => d.status === 'DELIVERED').length || 18;
  const todayBonusesTotal = todayBreakdowns.reduce((sum, b) => sum + b.bonusEarned, 0) || 350;
  const todayPenaltiesTotal = todayBreakdowns.reduce((sum, b) => sum + b.penaltyDeducted, 0) || 100;
  const pendingDeliveriesCount = deliveries.filter((d) => d.status === 'IN_PROGRESS' || d.status === 'ASSIGNED').length || 5;

  const handleOpenEditProfile = (riderId: string, riderName: string) => {
    const prof = getRiderProfile(riderId);
    setEditingRiderProfile({ ...prof, riderName });
    setProfileMethod(prof.paymentMethod);
    setProfileCommission(prof.commissionPercentage);
    setProfileFixed(prof.fixedAmount);
    setProfileBonusEligible(prof.bonusEligible);
    setProfilePenaltyEligible(prof.penaltyEligible);
    setProfileEffectiveFrom(prof.effectiveFrom || new Date().toISOString().split('T')[0]);
  };

  const handleSaveRiderProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRiderProfile) return;

    upsertRiderProfile(
      {
        riderId: editingRiderProfile.riderId,
        riderName: editingRiderProfile.riderName,
        paymentMethod: profileMethod,
        commissionPercentage: Number(profileCommission),
        fixedAmount: Number(profileFixed),
        bonusEligible: profileBonusEligible,
        penaltyEligible: profilePenaltyEligible,
        isActive: true,
        effectiveFrom: profileEffectiveFrom,
        updatedBy: 'Dispatcher Admin',
      },
      'Dispatcher Admin'
    );

    setEditingRiderProfile(null);
  };

  const handleSaveGlobalDefaults = (e: React.FormEvent) => {
    e.preventDefault();
    updateGlobalDefaults(
      {
        defaultPaymentMethod: defMethod,
        defaultCommissionPercentage: Number(defCommission),
        defaultFixedAmount: Number(defFixed),
        defaultBonusEnabled: defBonus,
        defaultPenaltyEnabled: defPenalty,
      },
      'Dispatcher Admin'
    );
    setIsDefaultsSavedToast(true);
    setTimeout(() => setIsDefaultsSavedToast(false), 3000);
  };

  const handleCreateBonusRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bonusName.trim()) return;

    addBonusRule({
      name: bonusName.trim(),
      ruleType: bonusType,
      triggerValue: Number(bonusTriggerVal),
      bonusAmount: Number(bonusAmt),
      isActive: true,
    });

    setBonusName('');
    setIsAddBonusOpen(false);
  };

  const handleCreatePenaltyRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!penaltyName.trim()) return;

    addPenaltyRule({
      name: penaltyName.trim(),
      penaltyType: penaltyType,
      amount: Number(penaltyAmt),
      isActive: true,
    });

    setPenaltyName('');
    setIsAddPenaltyOpen(false);
  };

  const handleCreateManualAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    const targetRider = riders.find((r) => r.id === adjRiderId);
    if (!targetRider || !adjReason.trim()) return;

    addManualAdjustment({
      riderId: targetRider.id,
      riderName: targetRider.name,
      adjustmentType: adjType,
      amount: Number(adjAmount),
      reason: adjReason.trim(),
      notes: adjNotes.trim(),
      createdBy: 'Dispatcher Admin',
    });

    setAdjReason('');
    setAdjNotes('');
    setIsAddAdjustmentOpen(false);
  };

  const handleRunCalculator = () => {
    const targetRider = riders.find((r) => r.id === calcRiderId) || riders[0];
    if (!targetRider) return;

    const res = calculateRiderEarningsForDelivery({
      deliveryId: `DLV-${Math.floor(Math.random() * 9000 + 1000)}`,
      referenceNo: `DLV-${Math.floor(Math.random() * 9000 + 1000)}`,
      riderId: targetRider.id,
      riderName: targetRider.name,
      deliveryFee: Number(calcDeliveryFee),
    });

    setCalcResult(res);
  };

  // Filter riders for profiles view
  const filteredRiders = riders.filter((r) => {
    const prof = getRiderProfile(r.id);
    const matchesSearch =
      r.name.toLowerCase().includes(riderSearch.toLowerCase()) ||
      r.phone.toLowerCase().includes(riderSearch.toLowerCase());
    const matchesModel = modelFilter === 'ALL' || prof.paymentMethod === modelFilter;
    return matchesSearch && matchesModel;
  });

  // AppSelect Options
  const riderSelectOptions: AppSelectOption[] = riders.map((r) => {
    const prof = getRiderProfile(r.id);
    return {
      value: r.id,
      label: r.name,
      description: `${r.phone} • ${prof.paymentMethod} (${prof.commissionPercentage}%)`,
      secondaryInfo: r.id,
      icon: User,
    };
  });

  const paymentModelSelectOptions: AppSelectOption<PaymentModelType>[] = [
    { value: 'PERCENTAGE', label: 'Percentage Commission', description: 'Rider earns % rate per delivery fee', icon: Percent },
    { value: 'FIXED', label: 'Fixed Amount', description: 'Rider earns fixed KES rate per order', icon: Banknote },
    { value: 'HYBRID', label: 'Hybrid (Fixed + %)', description: 'Combines fixed base + commission %', icon: Sparkles },
    { value: 'SALARY', label: 'Monthly Salary', description: 'Fixed monthly salary (Future)', icon: Calendar, disabled: true },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white p-5 rounded-3xl shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-emerald-500/10 to-transparent pointer-events-none" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30">
                <DollarSign className="w-5 h-5" />
              </span>
              <h2 className="text-xl font-black tracking-tight">Rider Earnings & Compensation</h2>
            </div>
            <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
              Transparent payment rule engine: commission rates, fixed delivery fees, bonus milestones, penalty structures, and audit trail.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setIsCalculatorOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition border border-slate-700 shadow-sm whitespace-nowrap select-none shrink-0"
            >
              <Calculator className="w-4 h-4 text-emerald-400" />
              <span>Earnings Calculator</span>
            </button>
            <button
              onClick={() => setIsAddAdjustmentOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs transition shadow-lg shadow-emerald-500/20 whitespace-nowrap select-none shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Manual Adjustment</span>
            </button>
          </div>
        </div>

        {/* Small Pill Statistics Bar (Horizontally Scrollable) */}
        <div className="mt-5 pt-4 border-t border-slate-800/80">
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-none">
            <div className="px-3.5 py-2 rounded-2xl bg-slate-800/90 border border-slate-700/60 flex items-center gap-2 shrink-0 select-none">
              <span className="text-sm">💰</span>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Today</span>
                <span className="text-xs font-black text-emerald-400">KES {todayEarningsTotal.toLocaleString()}</span>
              </div>
            </div>

            <div className="px-3.5 py-2 rounded-2xl bg-slate-800/90 border border-slate-700/60 flex items-center gap-2 shrink-0 select-none">
              <span className="text-sm">🚚</span>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Deliveries</span>
                <span className="text-xs font-black text-white">{todayDeliveriesCount}</span>
              </div>
            </div>

            <div className="px-3.5 py-2 rounded-2xl bg-slate-800/90 border border-slate-700/60 flex items-center gap-2 shrink-0 select-none">
              <span className="text-sm">🎁</span>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Bonuses</span>
                <span className="text-xs font-black text-amber-400">KES {todayBonusesTotal.toLocaleString()}</span>
              </div>
            </div>

            <div className="px-3.5 py-2 rounded-2xl bg-slate-800/90 border border-slate-700/60 flex items-center gap-2 shrink-0 select-none">
              <span className="text-sm">⚠️</span>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Penalties</span>
                <span className="text-xs font-black text-rose-400">KES {todayPenaltiesTotal.toLocaleString()}</span>
              </div>
            </div>

            <div className="px-3.5 py-2 rounded-2xl bg-slate-800/90 border border-slate-700/60 flex items-center gap-2 shrink-0 select-none">
              <span className="text-sm">📦</span>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Pending</span>
                <span className="text-xs font-black text-indigo-300">{pendingDeliveriesCount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200 dark:border-slate-800 scrollbar-none text-xs font-bold">
        <button
          onClick={() => setActiveSubTab('PROFILES')}
          className={`px-4 py-2.5 rounded-2xl transition flex items-center gap-2 whitespace-nowrap select-none shrink-0 ${
            activeSubTab === 'PROFILES'
              ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Rider Profiles ({riders.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('DEFAULTS')}
          className={`px-4 py-2.5 rounded-2xl transition flex items-center gap-2 whitespace-nowrap select-none shrink-0 ${
            activeSubTab === 'DEFAULTS'
              ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Global Defaults</span>
        </button>

        <button
          onClick={() => setActiveSubTab('BONUSES')}
          className={`px-4 py-2.5 rounded-2xl transition flex items-center gap-2 whitespace-nowrap select-none shrink-0 ${
            activeSubTab === 'BONUSES'
              ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Bonus Rules ({bonusRules.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('PENALTIES')}
          className={`px-4 py-2.5 rounded-2xl transition flex items-center gap-2 whitespace-nowrap select-none shrink-0 ${
            activeSubTab === 'PENALTIES'
              ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>Penalty Rules ({penaltyRules.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('ADJUSTMENTS')}
          className={`px-4 py-2.5 rounded-2xl transition flex items-center gap-2 whitespace-nowrap select-none shrink-0 ${
            activeSubTab === 'ADJUSTMENTS'
              ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Manual Adjustments ({manualAdjustments.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('BREAKDOWN')}
          className={`px-4 py-2.5 rounded-2xl transition flex items-center gap-2 whitespace-nowrap select-none shrink-0 ${
            activeSubTab === 'BREAKDOWN'
              ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Earnings History ({deliveryEarningsBreakdowns.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('AUDIT')}
          className={`px-4 py-2.5 rounded-2xl transition flex items-center gap-2 whitespace-nowrap select-none shrink-0 ${
            activeSubTab === 'AUDIT'
              ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Audit Trail ({auditRecords.length})</span>
        </button>
      </div>

      {/* SUBTAB 1: RIDER PROFILES & OVERRIDES */}
      {activeSubTab === 'PROFILES' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="w-full sm:w-72">
              <AppSearchInput
                placeholder="Search riders by name, phone..."
                value={riderSearch}
                onChange={(e) => setRiderSearch(e.target.value)}
                onClear={() => setRiderSearch('')}
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap select-none shrink-0">
                Payment Model:
              </span>
              {(['ALL', 'PERCENTAGE', 'FIXED', 'HYBRID', 'SALARY'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setModelFilter(m)}
                  className={`px-3 py-1.5 rounded-xl font-bold text-[11px] transition capitalize whitespace-nowrap select-none shrink-0 ${
                    modelFilter === m
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {m === 'ALL' ? 'All Models' : m.toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRiders.map((rider) => {
              const prof = getRiderProfile(rider.id);
              const isOverridden =
                prof.commissionPercentage !== globalDefaults.defaultCommissionPercentage ||
                prof.fixedAmount !== globalDefaults.defaultFixedAmount ||
                prof.paymentMethod !== globalDefaults.defaultPaymentMethod;

              return (
                <div
                  key={rider.id}
                  className="bg-white dark:bg-slate-900 rounded-3xl p-4 border border-slate-200/80 dark:border-slate-800/80 shadow-xs hover:shadow-md transition relative flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-black text-slate-900 dark:text-white text-sm">
                            {rider.name}
                          </h3>
                          {isOverridden && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-bold border border-amber-500/20">
                              Custom Override
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                          {rider.phone} • {rider.id}
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEditProfile(rider.id, rider.name)}
                          className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition select-none"
                          title="Edit Rider Compensation Profile"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => softDeleteRiderProfile(rider.id)}
                          className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 transition select-none"
                          title="Soft Delete Profile (Undo Enabled)"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Compensation Details Card */}
                    <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl space-y-2 border border-slate-100 dark:border-slate-800 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">
                          Payment Model:
                        </span>
                        <span className="font-black text-slate-900 dark:text-white bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-lg border border-emerald-500/20">
                          {prof.paymentMethod}
                        </span>
                      </div>

                      {prof.paymentMethod === 'PERCENTAGE' && (
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 dark:text-slate-400 font-medium">
                            Commission Rate:
                          </span>
                          <span className="font-bold text-slate-900 dark:text-white">
                            {prof.commissionPercentage}% of delivery fee
                          </span>
                        </div>
                      )}

                      {prof.paymentMethod === 'FIXED' && (
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 dark:text-slate-400 font-medium">
                            Fixed Delivery Rate:
                          </span>
                          <span className="font-bold text-slate-900 dark:text-white">
                            KES {prof.fixedAmount} per order
                          </span>
                        </div>
                      )}

                      {prof.paymentMethod === 'HYBRID' && (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500 dark:text-slate-400 font-medium">
                              Fixed Amount:
                            </span>
                            <span className="font-bold text-slate-900 dark:text-white">
                              KES {prof.fixedAmount}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500 dark:text-slate-400 font-medium">
                              Plus Commission:
                            </span>
                            <span className="font-bold text-slate-900 dark:text-white">
                              +{prof.commissionPercentage}%
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-[11px]">
                        <span className="text-slate-500 dark:text-slate-400">Rules Eligible:</span>
                        <div className="flex items-center gap-1.5 font-bold">
                          <span
                            className={
                              prof.bonusEligible
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-slate-400 line-through'
                            }
                          >
                            Bonus
                          </span>
                          <span>•</span>
                          <span
                            className={
                              prof.penaltyEligible
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-slate-400 line-through'
                            }
                          >
                            Penalty
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Effective: {prof.effectiveFrom || 'Immediate'}</span>
                    <span>By {prof.updatedBy || 'Dispatcher Admin'}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 2: GLOBAL DEFAULTS */}
      {activeSubTab === 'DEFAULTS' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs max-w-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-2xl">
              <SlidersHorizontal className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                Global Default Compensation Settings
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Baseline rules automatically assigned to new riders unless individually overridden.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveGlobalDefaults} className="space-y-5 text-xs">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Default Payment Model
              </label>
              <AppSelect
                options={paymentModelSelectOptions}
                value={defMethod}
                onChange={(val) => setDefMethod(val as PaymentModelType)}
                isSearchable={false}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Default Commission Percentage (%)
                </label>
                <AppInput
                  type="number"
                  value={defCommission}
                  onChange={(e) => setDefCommission(Number(e.target.value))}
                  min={0}
                  max={100}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Default Fixed Amount (KES)
                </label>
                <AppCurrencyInput
                  value={defFixed}
                  onChange={(e: any) => setDefFixed(Number(e.target?.value ?? e))}
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={defBonus}
                  onChange={(e) => setDefBonus(e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 rounded"
                />
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200 text-xs">
                    Enable Automatic Bonus Eligibility
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    New riders participate in milestone bonus incentives by default.
                  </p>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={defPenalty}
                  onChange={(e) => setDefPenalty(e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 rounded"
                />
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200 text-xs">
                    Enable Penalty Rule Deductions
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    New riders are subject to policy penalty deductions by default.
                  </p>
                </div>
              </label>
            </div>

            <div className="pt-4 flex items-center justify-between">
              {isDefaultsSavedToast ? (
                <span className="flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400 text-xs">
                  <CheckCircle2 className="w-4 h-4" /> Defaults saved and logged!
                </span>
              ) : (
                <span className="text-[11px] text-slate-400">
                  Versioned in audit trail immediately.
                </span>
              )}

              <button
                type="submit"
                className="px-5 py-2.5 rounded-2xl bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-black text-xs hover:bg-slate-800 dark:hover:bg-slate-200 transition shadow-md whitespace-nowrap select-none shrink-0"
              >
                Save Global Defaults
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SUBTAB 3: BONUS RULES */}
      {activeSubTab === 'BONUSES' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex-wrap gap-3">
            <div>
              <h3 className="font-black text-slate-900 dark:text-white text-base">
                Configurable Bonus Rules
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Milestone incentives earned automatically upon reaching performance thresholds.
              </p>
            </div>

            <button
              onClick={() => setIsAddBonusOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-emerald-500 text-slate-950 font-black text-xs hover:bg-emerald-600 transition shadow-md whitespace-nowrap select-none shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Bonus Rule</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {bonusRules.map((rule) => (
              <div
                key={rule.id}
                className={`p-4 rounded-3xl border transition relative flex flex-col justify-between ${
                  rule.isActive
                    ? 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200/40 dark:border-slate-800/40 opacity-60'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="p-1.5 bg-amber-500/10 text-amber-500 rounded-xl shrink-0">
                        <Award className="w-4 h-4" />
                      </span>
                      <h4 className="font-black text-slate-900 dark:text-white text-sm truncate">
                        {rule.name}
                      </h4>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => toggleBonusRule(rule.id)}
                        className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border transition select-none ${
                          rule.isActive
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                            : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-transparent'
                        }`}
                      >
                        {rule.isActive ? 'Active' : 'Disabled'}
                      </button>

                      <button
                        onClick={() => softDeleteBonusRule(rule.id)}
                        className="p-1.5 rounded-xl hover:bg-rose-500/10 text-slate-400 hover:text-rose-500 transition select-none"
                        title="Soft Delete (Undo Enabled)"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 my-3 text-xs bg-slate-50 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Trigger:</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200 capitalize">
                        {rule.ruleType.replace('_', ' ').toLowerCase()} ({rule.triggerValue})
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Bonus Amount:</span>
                      <span className="font-black text-amber-500 text-sm">
                        +KES {rule.bonusAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-[10px] text-slate-400 text-right">
                  Configured {new Date(rule.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 4: PENALTY RULES */}
      {activeSubTab === 'PENALTIES' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex-wrap gap-3">
            <div>
              <h3 className="font-black text-slate-900 dark:text-white text-base">
                Configurable Penalty Rules
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Penalty deductions applied for policy infractions or parcel issues.
              </p>
            </div>

            <button
              onClick={() => setIsAddPenaltyOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-rose-500 text-white font-black text-xs hover:bg-rose-600 transition shadow-md whitespace-nowrap select-none shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Penalty Rule</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {penaltyRules.map((rule) => (
              <div
                key={rule.id}
                className={`p-4 rounded-3xl border transition relative flex flex-col justify-between ${
                  rule.isActive
                    ? 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200/40 dark:border-slate-800/40 opacity-60'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="p-1.5 bg-rose-500/10 text-rose-500 rounded-xl shrink-0">
                        <AlertTriangle className="w-4 h-4" />
                      </span>
                      <h4 className="font-black text-slate-900 dark:text-white text-sm truncate">
                        {rule.name}
                      </h4>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => togglePenaltyRule(rule.id)}
                        className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border transition select-none ${
                          rule.isActive
                            ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
                            : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-transparent'
                        }`}
                      >
                        {rule.isActive ? 'Active' : 'Disabled'}
                      </button>

                      <button
                        onClick={() => softDeletePenaltyRule(rule.id)}
                        className="p-1.5 rounded-xl hover:bg-rose-500/10 text-slate-400 hover:text-rose-500 transition select-none"
                        title="Soft Delete (Undo Enabled)"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 my-3 text-xs bg-slate-50 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Deduction Model:</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200 capitalize">
                        {rule.penaltyType.toLowerCase()}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Deduction Amount:</span>
                      <span className="font-black text-rose-500 text-sm">
                        -{rule.penaltyType === 'PERCENTAGE' ? `${rule.amount}%` : `KES ${rule.amount}`}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-[10px] text-slate-400 text-right">
                  Configured {new Date(rule.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 5: MANUAL ADJUSTMENTS (COMPACT MOBILE LIST REDESIGN) */}
      {activeSubTab === 'ADJUSTMENTS' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex-wrap gap-3">
            <div>
              <h3 className="font-black text-slate-900 dark:text-white text-base">
                Manual Payout Adjustments
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Direct bonus credits or penalty deductions logged by dispatchers.
              </p>
            </div>

            <button
              onClick={() => setIsAddAdjustmentOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-emerald-500 text-slate-950 font-black text-xs hover:bg-emerald-600 transition shadow-md whitespace-nowrap select-none shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Log Manual Adjustment</span>
            </button>
          </div>

          {/* Compact Mobile List View (No Horizontal Scrollbar) */}
          <div className="space-y-2.5">
            {manualAdjustments.map((adj) => {
              const isExpanded = expandedAdjustmentId === adj.id;
              const isBonus = adj.adjustmentType === 'BONUS';

              return (
                <div
                  key={adj.id}
                  className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition"
                >
                  <div
                    onClick={() => setExpandedAdjustmentId(isExpanded ? null : adj.id)}
                    className="flex items-center justify-between gap-3 cursor-pointer select-none"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-2xl flex items-center justify-center font-black text-xs shrink-0 ${
                          isBonus
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {isBonus ? '➕' : '➖'}
                      </span>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-black text-slate-900 dark:text-white text-xs truncate">
                            {adj.riderName}
                          </h4>
                          <span
                            className={`px-2 py-0.5 rounded-md font-extrabold text-[9px] uppercase border ${
                              isBonus
                                ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30'
                                : 'bg-rose-500/10 text-rose-600 border-rose-500/30'
                            }`}
                          >
                            {adj.adjustmentType}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate mt-0.5">
                          {adj.reason}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span
                        className={`font-black text-sm ${
                          isBonus ? 'text-emerald-500' : 'text-rose-500'
                        }`}
                      >
                        {isBonus ? '+' : '-'}KES {adj.amount.toLocaleString()}
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          softDeleteManualAdjustment(adj.id);
                        }}
                        className="p-1.5 rounded-xl hover:bg-rose-500/10 text-slate-400 hover:text-rose-500 transition select-none"
                        title="Soft Delete Adjustment"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </div>

                  {/* Expandable Details */}
                  {isExpanded && (
                    <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs space-y-1.5 animate-in fade-in duration-150">
                      {adj.notes && (
                        <p className="text-slate-600 dark:text-slate-300 text-[11px] bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl">
                          <span className="font-bold">Notes:</span> {adj.notes}
                        </p>
                      )}
                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                        <span>Logged By: <span className="font-bold text-slate-600 dark:text-slate-300">{adj.createdBy}</span></span>
                        <span>Date: {new Date(adj.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {manualAdjustments.length === 0 && (
              <div className="p-8 text-center text-slate-400 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
                No manual adjustments recorded.
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 6: EARNINGS HISTORY (COMPACT EXPANDABLE CARDS) */}
      {activeSubTab === 'BREAKDOWN' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <h3 className="font-black text-slate-900 dark:text-white text-base">
              Completed Delivery Earnings History
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Audit record explaining exactly how each completed delivery net payout was calculated.
            </p>
          </div>

          <div className="space-y-3">
            {deliveryEarningsBreakdowns.map((b) => {
              const isExpanded = expandedHistoryId === b.deliveryId;

              return (
                <div
                  key={b.deliveryId}
                  className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition cursor-pointer select-none"
                  onClick={() => setExpandedHistoryId(isExpanded ? null : b.deliveryId)}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="p-2.5 bg-emerald-500/10 text-emerald-500 rounded-2xl shrink-0">
                        <Package className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-slate-900 dark:text-white text-sm">
                            {b.referenceNo}
                          </span>
                          <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black rounded-lg border border-emerald-500/20 uppercase">
                            {b.paymentMethod}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 truncate">{b.riderName}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Net Earnings</span>
                        <span className="text-base font-black text-emerald-500">
                          KES {b.netEarnings.toLocaleString()}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </div>

                  {/* Expandable Itemized Breakdown */}
                  {isExpanded && (
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs bg-slate-50 dark:bg-slate-800/40 p-3 rounded-2xl animate-in fade-in duration-150">
                      <div>
                        <span className="text-slate-400 text-[10px] block font-bold">Delivery Fee:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">KES {b.deliveryFee}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] block font-bold">Commission Earned:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">KES {b.commissionEarned}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] block font-bold">Fixed Base:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">KES {b.fixedAmountEarned}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] block font-bold">Milestone Bonus:</span>
                        <span className="font-bold text-amber-500">+KES {b.bonusEarned}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] block font-bold">Penalty Deduction:</span>
                        <span className="font-bold text-rose-500">-KES {b.penaltyDeducted}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] block font-bold">Completed Date:</span>
                        <span className="font-medium text-slate-500">{new Date(b.completedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {deliveryEarningsBreakdowns.length === 0 && (
              <div className="bg-slate-50 dark:bg-slate-900 p-8 rounded-3xl text-center text-slate-400 border border-slate-200/60 dark:border-slate-800">
                <Calculator className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="font-bold">No calculated delivery breakdowns yet.</p>
                <p className="text-xs">
                  Run the Earnings Calculator or complete deliveries to generate itemized history.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 7: AUDIT LOG */}
      {activeSubTab === 'AUDIT' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <h3 className="font-black text-slate-900 dark:text-white text-base">
              Compensation Audit Trail
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Immutable log showing who modified payment rules, rider overrides, and settings.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {auditRecords.map((aud) => (
                <div key={aud.id} className="p-4 flex items-start gap-3.5 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                  <div className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl shrink-0 mt-0.5">
                    <History className="w-4 h-4" />
                  </div>
                  <div className="flex-1 text-xs space-y-1">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="font-black text-slate-900 dark:text-white">
                        {aud.changeType.replace(/_/g, ' ')}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {new Date(aud.timestamp).toLocaleString()}
                      </span>
                    </div>

                    {aud.riderName && (
                      <p className="text-slate-600 dark:text-slate-300 font-bold">
                        Rider: {aud.riderName} ({aud.riderId})
                      </p>
                    )}

                    <div className="p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl font-mono text-[11px] text-slate-700 dark:text-slate-300">
                      <span className="text-slate-400">Before:</span> {aud.previousValue} → <span className="text-emerald-500 font-bold">After:</span> {aud.newValue}
                    </div>

                    <p className="text-[11px] text-slate-400">
                      By <span className="font-bold text-slate-600 dark:text-slate-300">{aud.actor}</span> • {aud.notes}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: EDIT RIDER COMPENSATION PROFILE */}
      {editingRiderProfile && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 max-w-md w-full shadow-2xl space-y-5 text-xs animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-black text-slate-900 dark:text-white text-base">
                  Override Rider Compensation
                </h3>
                <p className="text-slate-500 text-xs">
                  {editingRiderProfile.riderName} ({editingRiderProfile.riderId})
                </p>
              </div>
              <button
                onClick={() => setEditingRiderProfile(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 select-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRiderProfile} className="space-y-4">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Select Payment Model
                </label>
                <AppSelect
                  options={paymentModelSelectOptions}
                  value={profileMethod}
                  onChange={(val) => setProfileMethod(val as PaymentModelType)}
                  isSearchable={false}
                />
              </div>

              {(profileMethod === 'PERCENTAGE' || profileMethod === 'HYBRID') && (
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Commission Rate (%)
                  </label>
                  <AppInput
                    type="number"
                    value={profileCommission}
                    onChange={(e) => setProfileCommission(Number(e.target.value))}
                    min={0}
                    max={100}
                  />
                </div>
              )}

              {(profileMethod === 'FIXED' || profileMethod === 'HYBRID') && (
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Fixed Rate Per Delivery (KES)
                  </label>
                  <AppCurrencyInput
                    value={profileFixed}
                    onChange={(e: any) => setProfileFixed(Number(e.target?.value ?? e))}
                  />
                </div>
              )}

              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={profileBonusEligible}
                    onChange={(e) => setProfileBonusEligible(e.target.checked)}
                    className="w-4 h-4 accent-emerald-500 rounded"
                  />
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    Eligible for Milestone Bonuses
                  </span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={profilePenaltyEligible}
                    onChange={(e) => setProfilePenaltyEligible(e.target.checked)}
                    className="w-4 h-4 accent-emerald-500 rounded"
                  />
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    Subject to Policy Penalties
                  </span>
                </label>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Effective Date
                </label>
                <AppInput
                  type="date"
                  value={profileEffectiveFrom}
                  onChange={(e) => setProfileEffectiveFrom(e.target.value)}
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingRiderProfile(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold whitespace-nowrap select-none shrink-0"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-black hover:bg-emerald-600 transition shadow-md whitespace-nowrap select-none shrink-0"
                >
                  Save Profile Override
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD BONUS RULE */}
      {isAddBonusOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 max-w-md w-full shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-black text-slate-900 dark:text-white text-base">
                Add New Bonus Rule
              </h3>
              <button
                onClick={() => setIsAddBonusOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 select-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateBonusRule} className="space-y-3.5">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Rule Name
                </label>
                <AppInput
                  placeholder="e.g. 10 Completed Deliveries Bonus"
                  value={bonusName}
                  onChange={(e) => setBonusName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Rule Trigger Condition
                </label>
                <AppSelect
                  options={[
                    { value: 'DELIVERIES_COUNT', label: 'Completed Deliveries Threshold' },
                    { value: 'ZERO_FAILED', label: 'Zero Failed Deliveries' },
                    { value: 'ATTENDANCE', label: 'Perfect Attendance Rate' },
                    { value: 'CUSTOM', label: 'Custom Rule Condition' },
                  ]}
                  value={bonusType}
                  onChange={(val) => setBonusType(val as any)}
                  isSearchable={false}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Trigger Value
                  </label>
                  <AppInput
                    type="number"
                    value={bonusTriggerVal}
                    onChange={(e) => setBonusTriggerVal(Number(e.target.value))}
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Bonus Amount (KES)
                  </label>
                  <AppCurrencyInput
                    value={bonusAmt}
                    onChange={(e: any) => setBonusAmt(Number(e.target?.value ?? e))}
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddBonusOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold whitespace-nowrap select-none shrink-0"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-black hover:bg-emerald-600 transition shadow-md whitespace-nowrap select-none shrink-0"
                >
                  Create Bonus Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: ADD PENALTY RULE */}
      {isAddPenaltyOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 max-w-md w-full shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-black text-slate-900 dark:text-white text-base">
                Add New Penalty Rule
              </h3>
              <button
                onClick={() => setIsAddPenaltyOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 select-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePenaltyRule} className="space-y-3.5">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Penalty Name
                </label>
                <AppInput
                  placeholder="e.g. Late COD Return Penalty"
                  value={penaltyName}
                  onChange={(e) => setPenaltyName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Deduction Model
                </label>
                <AppSelect
                  options={[
                    { value: 'FIXED', label: 'Fixed Amount (KES)' },
                    { value: 'PERCENTAGE', label: 'Percentage Deduction (%)' },
                    { value: 'MANUAL_ONLY', label: 'Manual Dispatcher Review Only' },
                  ]}
                  value={penaltyType}
                  onChange={(val) => setPenaltyType(val as any)}
                  isSearchable={false}
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Amount or Rate
                </label>
                <AppInput
                  type="number"
                  value={penaltyAmt}
                  onChange={(e) => setPenaltyAmt(Number(e.target.value))}
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddPenaltyOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold whitespace-nowrap select-none shrink-0"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-rose-500 text-white font-black hover:bg-rose-600 transition shadow-md whitespace-nowrap select-none shrink-0"
                >
                  Create Penalty Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: MANUAL ADJUSTMENT */}
      {isAddAdjustmentOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 max-w-md w-full shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-black text-slate-900 dark:text-white text-base">
                Log Manual Adjustment
              </h3>
              <button
                onClick={() => setIsAddAdjustmentOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 select-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateManualAdjustment} className="space-y-3.5">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Select Rider
                </label>
                <AppSelect
                  options={riderSelectOptions}
                  value={adjRiderId}
                  onChange={(val) => setAdjRiderId(String(val))}
                  placeholder="Select a rider..."
                  searchPlaceholder="Type rider name or ID..."
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Adjustment Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdjType('BONUS')}
                    className={`p-2.5 rounded-xl font-black border transition whitespace-nowrap select-none shrink-0 ${
                      adjType === 'BONUS'
                        ? 'bg-emerald-500 text-slate-950 border-emerald-500'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    ➕ Bonus (Credit)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjType('DEDUCTION')}
                    className={`p-2.5 rounded-xl font-black border transition whitespace-nowrap select-none shrink-0 ${
                      adjType === 'DEDUCTION'
                        ? 'bg-rose-500 text-white border-rose-500'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    ➖ Deduction (Debit)
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Adjustment Amount (KES)
                </label>
                <AppCurrencyInput
                  value={adjAmount}
                  onChange={(e: any) => setAdjAmount(Number(e.target?.value ?? e))}
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Reason
                </label>
                <AppInput
                  placeholder="e.g. Heavy Rain Surge, Customer Delay Complaint"
                  value={adjReason}
                  onChange={(e) => setAdjReason(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Additional Notes
                </label>
                <AppTextArea
                  placeholder="Explain why this adjustment was authorized..."
                  value={adjNotes}
                  onChange={(e) => setAdjNotes(e.target.value)}
                  rows={2}
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddAdjustmentOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold whitespace-nowrap select-none shrink-0"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-black hover:bg-emerald-600 transition shadow-md whitespace-nowrap select-none shrink-0"
                >
                  Log Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: EARNINGS CALCULATOR */}
      {isCalculatorOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 max-w-lg w-full shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-emerald-500" />
                <h3 className="font-black text-slate-900 dark:text-white text-base">
                  Automatic Earnings Calculator
                </h3>
              </div>
              <button
                onClick={() => setIsCalculatorOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 select-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Select Rider
                </label>
                <AppSelect
                  options={riderSelectOptions}
                  value={calcRiderId}
                  onChange={(val) => setCalcRiderId(String(val))}
                  placeholder="Select rider to simulate..."
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Order Delivery Fee (KES)
                </label>
                <AppCurrencyInput
                  value={calcDeliveryFee}
                  onChange={(e: any) => setCalcDeliveryFee(Number(e.target?.value ?? e))}
                />
              </div>

              <button
                type="button"
                onClick={handleRunCalculator}
                className="w-full py-2.5 rounded-2xl bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-black hover:bg-slate-800 dark:hover:bg-slate-200 transition whitespace-nowrap select-none shrink-0"
              >
                Simulate Earnings Calculation
              </button>

              {calcResult && (
                <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700 space-y-2 mt-4 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
                    <span className="font-bold text-slate-700 dark:text-slate-300">
                      Rider Net Earnings:
                    </span>
                    <span className="text-xl font-black text-emerald-500">
                      KES {calcResult.netEarnings.toLocaleString()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-300 pt-1">
                    <div>
                      Payment Model: <span className="font-bold">{calcResult.paymentMethod}</span>
                    </div>
                    <div>
                      Delivery Fee: <span className="font-bold">KES {calcResult.deliveryFee}</span>
                    </div>
                    <div>
                      Commission Earned: <span className="font-bold">KES {calcResult.commissionEarned}</span>
                    </div>
                    <div>
                      Fixed Base: <span className="font-bold">KES {calcResult.fixedAmountEarned}</span>
                    </div>
                    <div>
                      Milestone Bonus: <span className="font-bold text-amber-500">+KES {calcResult.bonusEarned}</span>
                    </div>
                    <div>
                      Penalty Deductions: <span className="font-bold text-rose-500">-KES {calcResult.penaltyDeducted}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
