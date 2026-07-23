import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nativeService } from '../services/nativeService';
import { RiderEarningsService } from '../services/backend/RiderEarningsService';
import { useTrashArchiveStore, DeletableItemType } from './trashArchiveStore';

export type PaymentModelType = 'PERCENTAGE' | 'FIXED' | 'HYBRID' | 'SALARY';

export interface RiderPaymentProfile {
  id: string;
  riderId: string;
  riderName: string;
  paymentMethod: PaymentModelType;
  commissionPercentage: number; // e.g. 20 = 20%
  fixedAmount: number; // KES amount per delivery
  monthlySalary?: number; // Disabled for future implementation
  bonusEligible: boolean;
  penaltyEligible: boolean;
  isActive: boolean;
  effectiveFrom: string;
  lastUpdated: string;
  updatedBy: string;
}

export interface GlobalPaymentDefaults {
  defaultPaymentMethod: PaymentModelType;
  defaultCommissionPercentage: number;
  defaultFixedAmount: number;
  defaultBonusEnabled: boolean;
  defaultPenaltyEnabled: boolean;
}

export interface BonusRule {
  id: string;
  name: string;
  ruleType: 'DELIVERIES_COUNT' | 'ZERO_FAILED' | 'ATTENDANCE' | 'CUSTOM';
  triggerValue: number; // e.g. 10 deliveries
  bonusAmount: number; // KES
  isActive: boolean;
  createdAt: string;
}

export interface PenaltyRule {
  id: string;
  name: string;
  penaltyType: 'FIXED' | 'PERCENTAGE' | 'MANUAL_ONLY';
  amount: number; // KES or %
  isActive: boolean;
  createdAt: string;
}

export interface ManualAdjustment {
  id: string;
  riderId: string;
  riderName: string;
  adjustmentType: 'BONUS' | 'DEDUCTION';
  amount: number; // KES
  reason: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
}

export interface EarningsAuditRecord {
  id: string;
  changeType:
    | 'COMMISSION_CHANGED'
    | 'PAYMENT_METHOD_CHANGED'
    | 'BONUS_ADDED'
    | 'BONUS_DELETED'
    | 'PENALTY_APPLIED'
    | 'PENALTY_DELETED'
    | 'MANUAL_ADJUSTMENT'
    | 'MANUAL_ADJUSTMENT_DELETED'
    | 'PROFILE_DELETED'
    | 'DEFAULT_SETTINGS_UPDATED';
  riderId?: string;
  riderName?: string;
  actor: string;
  timestamp: string;
  previousValue: string;
  newValue: string;
  notes: string;
}

export interface CompletedDeliveryEarningsBreakdown {
  deliveryId: string;
  referenceNo: string;
  riderId: string;
  riderName: string;
  deliveryFee: number;
  paymentMethod: PaymentModelType;
  commissionEarned: number;
  fixedAmountEarned: number;
  bonusEarned: number;
  penaltyDeducted: number;
  manualAdjustment: number;
  netEarnings: number;
  completedAt: string;
}

interface RiderEarningsState {
  globalDefaults: GlobalPaymentDefaults;
  paymentProfiles: RiderPaymentProfile[];
  bonusRules: BonusRule[];
  penaltyRules: PenaltyRule[];
  manualAdjustments: ManualAdjustment[];
  auditRecords: EarningsAuditRecord[];
  deliveryEarningsBreakdowns: CompletedDeliveryEarningsBreakdown[];

  // Sync with Supabase
  syncWithSupabase: () => Promise<void>;

  // Actions
  updateGlobalDefaults: (defaults: Partial<GlobalPaymentDefaults>, actor?: string) => void;
  upsertRiderProfile: (profile: Omit<RiderPaymentProfile, 'id' | 'lastUpdated'>, actor?: string) => void;
  getRiderProfile: (riderId: string) => RiderPaymentProfile;
  softDeleteRiderProfile: (riderId: string, actor?: string) => void;
  
  // Rules
  addBonusRule: (rule: Omit<BonusRule, 'id' | 'createdAt'>, actor?: string) => void;
  updateBonusRule: (id: string, updates: Partial<BonusRule>, actor?: string) => void;
  toggleBonusRule: (id: string, actor?: string) => void;
  softDeleteBonusRule: (id: string, actor?: string) => void;

  addPenaltyRule: (rule: Omit<PenaltyRule, 'id' | 'createdAt'>, actor?: string) => void;
  updatePenaltyRule: (id: string, updates: Partial<PenaltyRule>, actor?: string) => void;
  togglePenaltyRule: (id: string, actor?: string) => void;
  softDeletePenaltyRule: (id: string, actor?: string) => void;

  // Manual Adjustments
  addManualAdjustment: (adj: Omit<ManualAdjustment, 'id' | 'createdAt'>, actor?: string) => void;
  deleteManualAdjustment: (id: string, actor?: string) => void;
  softDeleteManualAdjustment: (id: string, actor?: string) => void;

  // Restore deleted items via Undo Snackbar
  restoreDeletedItem: (itemType: DeletableItemType, itemData: any) => void;

  // Edge function / real calculation engine
  calculateRiderEarningsForDelivery: (params: {
    deliveryId: string;
    referenceNo: string;
    riderId: string;
    riderName: string;
    deliveryFee: number;
  }) => CompletedDeliveryEarningsBreakdown;

  // Edge Function Invoker
  invokeEdgeFunction: (functionName: string, payload: any) => Promise<{ success: boolean; data?: any; message?: string }>;
}

const DEFAULT_GLOBAL: GlobalPaymentDefaults = {
  defaultPaymentMethod: 'PERCENTAGE',
  defaultCommissionPercentage: 20,
  defaultFixedAmount: 80,
  defaultBonusEnabled: true,
  defaultPenaltyEnabled: true,
};

const INITIAL_PROFILES: RiderPaymentProfile[] = [
  {
    id: 'PROF-101',
    riderId: 'RD-01',
    riderName: 'John Kamau',
    paymentMethod: 'PERCENTAGE',
    commissionPercentage: 25,
    fixedAmount: 80,
    bonusEligible: true,
    penaltyEligible: true,
    isActive: true,
    effectiveFrom: '2026-01-01',
    lastUpdated: '2026-07-20T10:00:00Z',
    updatedBy: 'Dispatcher Admin',
  },
  {
    id: 'PROF-102',
    riderId: 'RD-02',
    riderName: 'Mary Wanjiku',
    paymentMethod: 'FIXED',
    commissionPercentage: 20,
    fixedAmount: 120,
    bonusEligible: true,
    penaltyEligible: false,
    isActive: true,
    effectiveFrom: '2026-02-15',
    lastUpdated: '2026-07-18T14:30:00Z',
    updatedBy: 'Dispatcher Admin',
  },
  {
    id: 'PROF-103',
    riderId: 'RD-03',
    riderName: 'Peter Ochieng',
    paymentMethod: 'HYBRID',
    commissionPercentage: 10,
    fixedAmount: 80,
    bonusEligible: true,
    penaltyEligible: true,
    isActive: true,
    effectiveFrom: '2026-03-01',
    lastUpdated: '2026-07-22T09:15:00Z',
    updatedBy: 'Dispatcher Admin',
  },
];

const INITIAL_BONUS_RULES: BonusRule[] = [
  {
    id: 'BN-01',
    name: '10 Completed Deliveries Milestone',
    ruleType: 'DELIVERIES_COUNT',
    triggerValue: 10,
    bonusAmount: 200,
    isActive: true,
    createdAt: '2026-06-01T00:00:00Z',
  },
  {
    id: 'BN-02',
    name: '20 Completed Deliveries Surge',
    ruleType: 'DELIVERIES_COUNT',
    triggerValue: 20,
    bonusAmount: 500,
    isActive: true,
    createdAt: '2026-06-01T00:00:00Z',
  },
  {
    id: 'BN-03',
    name: 'Zero Failed Deliveries Incentive',
    ruleType: 'ZERO_FAILED',
    triggerValue: 1,
    bonusAmount: 300,
    isActive: true,
    createdAt: '2026-06-01T00:00:00Z',
  },
];

const INITIAL_PENALTY_RULES: PenaltyRule[] = [
  {
    id: 'PN-01',
    name: 'Late COD Cash Return Penalty',
    penaltyType: 'FIXED',
    amount: 150,
    isActive: true,
    createdAt: '2026-06-01T00:00:00Z',
  },
  {
    id: 'PN-02',
    name: 'Damaged or Missing Parcel',
    penaltyType: 'FIXED',
    amount: 500,
    isActive: true,
    createdAt: '2026-06-01T00:00:00Z',
  },
  {
    id: 'PN-03',
    name: 'Repeated Failed Deliveries Rate',
    penaltyType: 'PERCENTAGE',
    amount: 15,
    isActive: true,
    createdAt: '2026-06-01T00:00:00Z',
  },
];

const INITIAL_MANUAL_ADJUSTMENTS: ManualAdjustment[] = [
  {
    id: 'ADJ-101',
    riderId: 'RD-01',
    riderName: 'John Kamau',
    adjustmentType: 'BONUS',
    amount: 300,
    reason: 'Heavy Rain Rush Surge Bonus',
    notes: 'Approved by Dispatcher for night duty in Westlands zone',
    createdBy: 'Dispatcher Admin',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 'ADJ-102',
    riderId: 'RD-03',
    riderName: 'Peter Ochieng',
    adjustmentType: 'DEDUCTION',
    amount: 100,
    reason: 'Customer Delay Complaint',
    notes: 'Unexcused 45-min delay on express order DLV-8821',
    createdBy: 'Dispatcher Admin',
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
];

const INITIAL_AUDITS: EarningsAuditRecord[] = [
  {
    id: 'AUD-001',
    changeType: 'DEFAULT_SETTINGS_UPDATED',
    actor: 'System Admin',
    timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
    previousValue: 'Default Commission: 15%',
    newValue: 'Default Commission: 20%',
    notes: 'Adjusted platform baseline rider incentive rates',
  },
  {
    id: 'AUD-002',
    changeType: 'COMMISSION_CHANGED',
    riderId: 'RD-01',
    riderName: 'John Kamau',
    actor: 'Dispatcher Admin',
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    previousValue: 'Commission Rate: 20%',
    newValue: 'Commission Rate: 25%',
    notes: 'Upgraded senior rider performance tiers',
  },
];

export const useRiderEarningsStore = create<RiderEarningsState>()(
  persist(
    (set, get) => ({
      globalDefaults: DEFAULT_GLOBAL,
      paymentProfiles: INITIAL_PROFILES,
      bonusRules: INITIAL_BONUS_RULES,
      penaltyRules: INITIAL_PENALTY_RULES,
      manualAdjustments: INITIAL_MANUAL_ADJUSTMENTS,
      auditRecords: INITIAL_AUDITS,
      deliveryEarningsBreakdowns: [],

      syncWithSupabase: async () => {
        try {
          const dbDefaults = await RiderEarningsService.getGlobalDefaults();
          const dbProfiles = await RiderEarningsService.getRiderProfiles();
          const dbBonuses = await RiderEarningsService.getBonusRules();
          const dbPenalties = await RiderEarningsService.getPenaltyRules();
          const dbAdjustments = await RiderEarningsService.getManualAdjustments();

          set((state) => ({
            globalDefaults: dbDefaults || state.globalDefaults,
            paymentProfiles: dbProfiles && dbProfiles.length > 0 ? dbProfiles : state.paymentProfiles,
            bonusRules: dbBonuses && dbBonuses.length > 0 ? dbBonuses : state.bonusRules,
            penaltyRules: dbPenalties && dbPenalties.length > 0 ? dbPenalties : state.penaltyRules,
            manualAdjustments: dbAdjustments && dbAdjustments.length > 0 ? dbAdjustments : state.manualAdjustments,
          }));
        } catch (err) {
          console.warn('[riderEarningsStore] Error syncing with Supabase:', err);
        }
      },

      updateGlobalDefaults: (defaults, actor = 'Dispatcher Admin') => {
        const current = get().globalDefaults;
        const updated = { ...current, ...defaults };
        
        const newAudit: EarningsAuditRecord = {
          id: `AUD-${Date.now()}`,
          changeType: 'DEFAULT_SETTINGS_UPDATED',
          actor,
          timestamp: new Date().toISOString(),
          previousValue: JSON.stringify(current),
          newValue: JSON.stringify(updated),
          notes: 'Global default payment compensation settings updated',
        };

        nativeService.hapticImpact('medium');

        set((state) => ({
          globalDefaults: updated,
          auditRecords: [newAudit, ...state.auditRecords],
        }));

        // Persist to Supabase & log audit
        RiderEarningsService.updateGlobalDefaults(updated, actor);
        RiderEarningsService.logAuditRecord(newAudit);
      },

      getRiderProfile: (riderId) => {
        const found = get().paymentProfiles.find((p) => p.riderId === riderId);
        if (found) return found;

        // Fallback to global defaults
        const defaults = get().globalDefaults;
        return {
          id: `PROF-DEF-${riderId}`,
          riderId,
          riderName: 'Rider',
          paymentMethod: defaults.defaultPaymentMethod,
          commissionPercentage: defaults.defaultCommissionPercentage,
          fixedAmount: defaults.defaultFixedAmount,
          bonusEligible: defaults.defaultBonusEnabled,
          penaltyEligible: defaults.defaultPenaltyEnabled,
          isActive: true,
          effectiveFrom: new Date().toISOString().split('T')[0],
          lastUpdated: new Date().toISOString(),
          updatedBy: 'System Defaults',
        };
      },

      upsertRiderProfile: (profile, actor = 'Dispatcher Admin') => {
        const state = get();
        const existing = state.paymentProfiles.find((p) => p.riderId === profile.riderId);
        const now = new Date().toISOString();

        let updatedProfiles: RiderPaymentProfile[];
        if (existing) {
          const updatedItem: RiderPaymentProfile = {
            ...existing,
            ...profile,
            lastUpdated: now,
            updatedBy: actor,
          };
          updatedProfiles = state.paymentProfiles.map((p) =>
            p.riderId === profile.riderId ? updatedItem : p
          );
        } else {
          const newItem: RiderPaymentProfile = {
            ...profile,
            id: `PROF-${Date.now()}`,
            lastUpdated: now,
            updatedBy: actor,
          };
          updatedProfiles = [newItem, ...state.paymentProfiles];
        }

        const auditType = existing && existing.paymentMethod !== profile.paymentMethod
          ? 'PAYMENT_METHOD_CHANGED'
          : 'COMMISSION_CHANGED';

        const newAudit: EarningsAuditRecord = {
          id: `AUD-${Date.now()}`,
          changeType: auditType,
          riderId: profile.riderId,
          riderName: profile.riderName,
          actor,
          timestamp: now,
          previousValue: existing
            ? `${existing.paymentMethod} (${existing.commissionPercentage}% / KES ${existing.fixedAmount})`
            : 'Default Profile',
          newValue: `${profile.paymentMethod} (${profile.commissionPercentage}% / KES ${profile.fixedAmount})`,
          notes: `Profile updated for rider ${profile.riderName}`,
        };

        nativeService.hapticImpact('heavy');

        set({
          paymentProfiles: updatedProfiles,
          auditRecords: [newAudit, ...state.auditRecords],
        });

        // Async Supabase sync
        RiderEarningsService.upsertRiderProfile(profile, actor);
        RiderEarningsService.logAuditRecord(newAudit);
      },

      softDeleteRiderProfile: (riderId, actor = 'Dispatcher Admin') => {
        const state = get();
        const target = state.paymentProfiles.find((p) => p.riderId === riderId);
        if (!target) return;

        // Perform soft delete via global trashArchiveStore
        useTrashArchiveStore.getState().softDeleteItem({
          itemId: target.id,
          itemType: 'payment_profile',
          title: `Profile for ${target.riderName}`,
          subtitle: `${target.paymentMethod} Model (${target.commissionPercentage}%)`,
          publicReference: target.riderId,
          itemData: target,
          actorName: actor,
          onExecuteDeleteStoreAction: () => {
            set((s) => ({
              paymentProfiles: s.paymentProfiles.filter((p) => p.riderId !== riderId),
            }));
          },
        });

        const newAudit: EarningsAuditRecord = {
          id: `AUD-${Date.now()}`,
          changeType: 'PROFILE_DELETED',
          riderId: target.riderId,
          riderName: target.riderName,
          actor,
          timestamp: new Date().toISOString(),
          previousValue: `${target.paymentMethod} (${target.commissionPercentage}%)`,
          newValue: 'Deleted (Moved to Trash)',
          notes: `Soft deleted compensation profile for ${target.riderName}`,
        };

        set((s) => ({ auditRecords: [newAudit, ...s.auditRecords] }));
        RiderEarningsService.logAuditRecord(newAudit);
      },

      addBonusRule: (rule, actor = 'Dispatcher Admin') => {
        const newRule: BonusRule = {
          ...rule,
          id: `BN-${Date.now()}`,
          createdAt: new Date().toISOString(),
        };

        const newAudit: EarningsAuditRecord = {
          id: `AUD-${Date.now()}`,
          changeType: 'BONUS_ADDED',
          actor,
          timestamp: new Date().toISOString(),
          previousValue: 'None',
          newValue: `${rule.name}: KES ${rule.bonusAmount}`,
          notes: `Added new bonus rule triggering at value ${rule.triggerValue}`,
        };

        nativeService.hapticImpact('medium');

        set((state) => ({
          bonusRules: [newRule, ...state.bonusRules],
          auditRecords: [newAudit, ...state.auditRecords],
        }));

        RiderEarningsService.createBonusRule(rule, actor);
        RiderEarningsService.logAuditRecord(newAudit);
      },

      updateBonusRule: (id, updates, actor = 'Dispatcher Admin') => {
        set((state) => ({
          bonusRules: state.bonusRules.map((b) => (b.id === id ? { ...b, ...updates } : b)),
        }));
      },

      toggleBonusRule: (id, actor = 'Dispatcher Admin') => {
        set((state) => ({
          bonusRules: state.bonusRules.map((b) =>
            b.id === id ? { ...b, isActive: !b.isActive } : b
          ),
        }));
      },

      softDeleteBonusRule: (id, actor = 'Dispatcher Admin') => {
        const state = get();
        const target = state.bonusRules.find((b) => b.id === id);
        if (!target) return;

        useTrashArchiveStore.getState().softDeleteItem({
          itemId: target.id,
          itemType: 'bonus_rule',
          title: target.name,
          subtitle: `Trigger: ${target.triggerValue} | +KES ${target.bonusAmount}`,
          publicReference: target.id,
          itemData: target,
          actorName: actor,
          onExecuteDeleteStoreAction: () => {
            set((s) => ({
              bonusRules: s.bonusRules.filter((b) => b.id !== id),
            }));
          },
        });

        const newAudit: EarningsAuditRecord = {
          id: `AUD-${Date.now()}`,
          changeType: 'BONUS_DELETED',
          actor,
          timestamp: new Date().toISOString(),
          previousValue: `${target.name} (+KES ${target.bonusAmount})`,
          newValue: 'Deleted (Moved to Trash)',
          notes: `Soft deleted bonus rule ${target.name}`,
        };

        set((s) => ({ auditRecords: [newAudit, ...s.auditRecords] }));
        RiderEarningsService.logAuditRecord(newAudit);
      },

      addPenaltyRule: (rule, actor = 'Dispatcher Admin') => {
        const newRule: PenaltyRule = {
          ...rule,
          id: `PN-${Date.now()}`,
          createdAt: new Date().toISOString(),
        };

        const newAudit: EarningsAuditRecord = {
          id: `AUD-${Date.now()}`,
          changeType: 'PENALTY_APPLIED',
          actor,
          timestamp: new Date().toISOString(),
          previousValue: 'None',
          newValue: `${rule.name}: ${rule.penaltyType === 'PERCENTAGE' ? `${rule.amount}%` : `KES ${rule.amount}`}`,
          notes: `Configured new penalty rule`,
        };

        nativeService.hapticImpact('medium');

        set((state) => ({
          penaltyRules: [newRule, ...state.penaltyRules],
          auditRecords: [newAudit, ...state.auditRecords],
        }));

        RiderEarningsService.createPenaltyRule(rule, actor);
        RiderEarningsService.logAuditRecord(newAudit);
      },

      updatePenaltyRule: (id, updates, actor = 'Dispatcher Admin') => {
        set((state) => ({
          penaltyRules: state.penaltyRules.map((p) => (p.id === id ? { ...p, ...updates } : p)),
        }));
      },

      togglePenaltyRule: (id, actor = 'Dispatcher Admin') => {
        set((state) => ({
          penaltyRules: state.penaltyRules.map((p) =>
            p.id === id ? { ...p, isActive: !p.isActive } : p
          ),
        }));
      },

      softDeletePenaltyRule: (id, actor = 'Dispatcher Admin') => {
        const state = get();
        const target = state.penaltyRules.find((p) => p.id === id);
        if (!target) return;

        useTrashArchiveStore.getState().softDeleteItem({
          itemId: target.id,
          itemType: 'penalty_rule',
          title: target.name,
          subtitle: `Type: ${target.penaltyType} | Amount: ${target.amount}`,
          publicReference: target.id,
          itemData: target,
          actorName: actor,
          onExecuteDeleteStoreAction: () => {
            set((s) => ({
              penaltyRules: s.penaltyRules.filter((p) => p.id !== id),
            }));
          },
        });

        const newAudit: EarningsAuditRecord = {
          id: `AUD-${Date.now()}`,
          changeType: 'PENALTY_DELETED',
          actor,
          timestamp: new Date().toISOString(),
          previousValue: `${target.name} (${target.amount})`,
          newValue: 'Deleted (Moved to Trash)',
          notes: `Soft deleted penalty rule ${target.name}`,
        };

        set((s) => ({ auditRecords: [newAudit, ...s.auditRecords] }));
        RiderEarningsService.logAuditRecord(newAudit);
      },

      addManualAdjustment: (adj, actor = 'Dispatcher Admin') => {
        const newAdj: ManualAdjustment = {
          ...adj,
          id: `ADJ-${Date.now()}`,
          createdAt: new Date().toISOString(),
        };

        const newAudit: EarningsAuditRecord = {
          id: `AUD-${Date.now()}`,
          changeType: 'MANUAL_ADJUSTMENT',
          riderId: adj.riderId,
          riderName: adj.riderName,
          actor,
          timestamp: new Date().toISOString(),
          previousValue: '0',
          newValue: `${adj.adjustmentType === 'BONUS' ? '+' : '-'} KES ${adj.amount}`,
          notes: `Manual adjustment (${adj.reason}): ${adj.notes || ''}`,
        };

        nativeService.hapticImpact('heavy');

        set((state) => ({
          manualAdjustments: [newAdj, ...state.manualAdjustments],
          auditRecords: [newAudit, ...state.auditRecords],
        }));

        RiderEarningsService.addManualAdjustment(adj, actor);
        RiderEarningsService.logAuditRecord(newAudit);
      },

      deleteManualAdjustment: (id, actor = 'Dispatcher Admin') => {
        get().softDeleteManualAdjustment(id, actor);
      },

      softDeleteManualAdjustment: (id, actor = 'Dispatcher Admin') => {
        const state = get();
        const target = state.manualAdjustments.find((a) => a.id === id);
        if (!target) return;

        useTrashArchiveStore.getState().softDeleteItem({
          itemId: target.id,
          itemType: 'manual_adjustment',
          title: `Adjustment for ${target.riderName}`,
          subtitle: `${target.adjustmentType === 'BONUS' ? '+' : '-'} KES ${target.amount} (${target.reason})`,
          publicReference: target.id,
          itemData: target,
          actorName: actor,
          onExecuteDeleteStoreAction: () => {
            set((s) => ({
              manualAdjustments: s.manualAdjustments.filter((a) => a.id !== id),
            }));
          },
        });

        const newAudit: EarningsAuditRecord = {
          id: `AUD-${Date.now()}`,
          changeType: 'MANUAL_ADJUSTMENT_DELETED',
          riderId: target.riderId,
          riderName: target.riderName,
          actor,
          timestamp: new Date().toISOString(),
          previousValue: `${target.adjustmentType} KES ${target.amount}`,
          newValue: 'Deleted (Moved to Trash)',
          notes: `Soft deleted manual adjustment (${target.reason})`,
        };

        set((s) => ({ auditRecords: [newAudit, ...s.auditRecords] }));
        RiderEarningsService.logAuditRecord(newAudit);
      },

      restoreDeletedItem: (itemType, itemData) => {
        if (!itemData) return;

        set((state) => {
          switch (itemType) {
            case 'bonus_rule':
              return { bonusRules: [itemData, ...state.bonusRules.filter((b) => b.id !== itemData.id)] };
            case 'penalty_rule':
              return { penaltyRules: [itemData, ...state.penaltyRules.filter((p) => p.id !== itemData.id)] };
            case 'manual_adjustment':
              return { manualAdjustments: [itemData, ...state.manualAdjustments.filter((a) => a.id !== itemData.id)] };
            case 'payment_profile':
              return { paymentProfiles: [itemData, ...state.paymentProfiles.filter((p) => p.riderId !== itemData.riderId)] };
            default:
              return state;
          }
        });
      },

      calculateRiderEarningsForDelivery: ({
        deliveryId,
        referenceNo,
        riderId,
        riderName,
        deliveryFee,
      }) => {
        const profile = get().getRiderProfile(riderId);

        let commissionEarned = 0;
        let fixedAmountEarned = 0;

        switch (profile.paymentMethod) {
          case 'PERCENTAGE':
            commissionEarned = Math.round(deliveryFee * (profile.commissionPercentage / 100));
            fixedAmountEarned = 0;
            break;

          case 'FIXED':
            commissionEarned = 0;
            fixedAmountEarned = profile.fixedAmount;
            break;

          case 'HYBRID':
            commissionEarned = Math.round(deliveryFee * (profile.commissionPercentage / 100));
            fixedAmountEarned = profile.fixedAmount;
            break;

          case 'SALARY':
            commissionEarned = 0;
            fixedAmountEarned = 0;
            break;
        }

        // Calculate bonus rules
        let bonusEarned = 0;
        if (profile.bonusEligible) {
          const activeBonusRules = get().bonusRules.filter((b) => b.isActive);
          if (activeBonusRules.length > 0) {
            bonusEarned = activeBonusRules[0].bonusAmount;
          }
        }

        // Calculate penalty rules
        let penaltyDeducted = 0;
        if (profile.penaltyEligible) {
          const activePenaltyRules = get().penaltyRules.filter((p) => p.isActive);
          if (activePenaltyRules.length > 0) {
            const first = activePenaltyRules[0];
            penaltyDeducted = first.penaltyType === 'PERCENTAGE'
              ? Math.round(deliveryFee * (first.amount / 100))
              : first.amount;
          }
        }

        // Manual adjustments for rider
        const riderAdjs = get().manualAdjustments.filter((a) => a.riderId === riderId);
        const manualTotal = riderAdjs.reduce((sum, a) => {
          return a.adjustmentType === 'BONUS' ? sum + a.amount : sum - a.amount;
        }, 0);

        const netEarnings = Math.max(
          0,
          commissionEarned + fixedAmountEarned + bonusEarned - penaltyDeducted + manualTotal
        );

        const breakdown: CompletedDeliveryEarningsBreakdown = {
          deliveryId,
          referenceNo,
          riderId,
          riderName,
          deliveryFee,
          paymentMethod: profile.paymentMethod,
          commissionEarned,
          fixedAmountEarned,
          bonusEarned,
          penaltyDeducted,
          manualAdjustment: manualTotal,
          netEarnings,
          completedAt: new Date().toISOString(),
        };

        set((state) => ({
          deliveryEarningsBreakdowns: [
            breakdown,
            ...state.deliveryEarningsBreakdowns.filter((b) => b.deliveryId !== deliveryId),
          ],
        }));

        RiderEarningsService.saveDeliveryEarnings(breakdown);

        return breakdown;
      },

      // Edge Function Executor Simulator
      invokeEdgeFunction: async (functionName, payload) => {
        console.log(`[Edge Function Call]: ${functionName}`, payload);
        await new Promise((res) => setTimeout(res, 250));

        switch (functionName) {
          case 'create-payment-profile':
          case 'update-payment-profile':
            get().upsertRiderProfile(payload);
            return { success: true, message: 'Rider payment profile updated successfully.' };

          case 'calculate-rider-earnings': {
            const result = get().calculateRiderEarningsForDelivery(payload);
            return { success: true, data: result, message: 'Earnings calculated automatically.' };
          }

          case 'apply-bonus':
            get().addBonusRule(payload);
            return { success: true, message: 'Bonus rule updated.' };

          case 'apply-penalty':
            get().addPenaltyRule(payload);
            return { success: true, message: 'Penalty rule updated.' };

          case 'create-manual-adjustment':
            get().addManualAdjustment(payload);
            return { success: true, message: 'Manual adjustment logged.' };

          case 'update-default-payment-settings':
            get().updateGlobalDefaults(payload);
            return { success: true, message: 'Global payment defaults saved.' };

          case 'list-rider-earnings':
            return {
              success: true,
              data: {
                profiles: get().paymentProfiles,
                defaults: get().globalDefaults,
                breakdowns: get().deliveryEarningsBreakdowns,
              },
            };

          default:
            return { success: false, message: `Function ${functionName} not recognized.` };
        }
      },
    }),
    {
      name: 'homage_rider_earnings_store_v2',
    }
  )
);
