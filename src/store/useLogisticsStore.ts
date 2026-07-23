import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  Role,
  Shop,
  Rider,
  RiderStatus,
  Delivery,
  BonusRule,
  WalletTransaction,
  CodReconciliation,
  CodReconciliationStatus,
  DailyClosing,
  FailureReason,
  TransactionType,
} from '../types';
import {
  INITIAL_SHOPS,
  INITIAL_RIDERS,
  INITIAL_DELIVERIES,
  INITIAL_BONUS_RULES,
  INITIAL_TRANSACTIONS,
  INITIAL_COD_RECONCILIATIONS,
  INITIAL_DAILY_CLOSING,
} from '../data/initialData';

import { generateReference } from '../utils/reference';

interface LogisticsState {
  currentRole: Role;
  activeShopId: string;
  activeRiderId: string;

  shops: Shop[];
  riders: Rider[];
  deliveries: Delivery[];
  bonusRules: BonusRule[];
  walletTransactions: WalletTransaction[];
  codReconciliations: CodReconciliation[];
  dailyClosing: DailyClosing;

  // Role switching
  setRole: (role: Role) => void;
  setActiveShopId: (shopId: string) => void;
  setActiveRiderId: (riderId: string) => void;

  // Shop actions
  createDeliveryRequest: (
    data: Omit<
      Delivery,
      | 'id'
      | 'status'
      | 'createdAt'
      | 'updatedAt'
      | 'history'
      | 'codReconciled'
      | 'codCollectedAmount'
    >
  ) => string;

  // Dispatcher actions
  markReadyForDispatch: (deliveryId: string, notes?: string) => void;
  assignDeliveryToRider: (deliveryId: string, riderId: string) => void;
  reassignDelivery: (deliveryId: string, newRiderId: string) => void;
  confirmReturnParcel: (deliveryId: string) => void;

  // Rider actions
  riderPickupDelivery: (deliveryId: string) => void;
  completeDelivery: (
    deliveryId: string,
    details: { codCollectedAmount?: number; notes?: string }
  ) => void;
  failDelivery: (
    deliveryId: string,
    reason: FailureReason,
    notes?: string
  ) => void;

  // COD Reconciliation
  processCodReconciliation: (
    reconciliationId: string,
    collectedCashHandedOver: number,
    notes?: string
  ) => void;

  // Rider & Wallet Management
  addRider: (
    data: Omit<
      Rider,
      | 'id'
      | 'walletBalance'
      | 'pendingCodCash'
      | 'totalDeliveries'
      | 'completedToday'
      | 'failedToday'
      | 'revenueGeneratedToday'
      | 'commissionEarnedToday'
      | 'bonusesEarnedToday'
      | 'joinedDate'
    >
  ) => void;
  updateRider: (riderId: string, updates: Partial<Rider>) => void;
  toggleRiderStatus: (riderId: string) => void;
  adjustRiderWallet: (
    riderId: string,
    type: TransactionType,
    amount: number,
    description: string
  ) => void;

  // Bonus Rules
  toggleBonusRule: (ruleId: string) => void;
  addBonusRule: (data: Omit<BonusRule, 'id'>) => void;
  updateBonusRule: (ruleId: string, updates: Partial<BonusRule>) => void;
  triggerRiderBonus: (riderId: string, bonusRuleId: string) => void;

  // Daily Closing
  executeDailyClosing: (notes?: string, acknowledgeDiscrepancy?: boolean) => void;

  // Reset
  resetToInitialData: () => void;
}

export const useLogisticsStore = create<LogisticsState>()(
  persist(
    (set, get) => ({
      currentRole: 'DISPATCHER',
      activeShopId: 'SHOP-001',
      activeRiderId: 'RIDER-101',

      shops: INITIAL_SHOPS,
      riders: INITIAL_RIDERS,
      deliveries: INITIAL_DELIVERIES,
      bonusRules: INITIAL_BONUS_RULES,
      walletTransactions: INITIAL_TRANSACTIONS,
      codReconciliations: INITIAL_COD_RECONCILIATIONS,
      dailyClosing: INITIAL_DAILY_CLOSING,

      setRole: (role) => set({ currentRole: role }),
      setActiveShopId: (activeShopId) => set({ activeShopId }),
      setActiveRiderId: (activeRiderId) => set({ activeRiderId }),

      createDeliveryRequest: (data) => {
        const id = `HOM-${Math.floor(100 + Math.random() * 900)}`;
        const now = new Date().toISOString();
        const referenceNo = generateReference('DLV');
        const returnParcelReferenceNo = data.hasReturnParcel
          ? generateReference('PCL')
          : undefined;

        const newDelivery: Delivery = {
          ...data,
          id,
          referenceNo,
          returnParcelReferenceNo,
          status: 'NEW_REQUEST',
          codCollectedAmount: 0,
          codReconciled: data.paymentType === 'PAID',
          createdAt: now,
          updatedAt: now,
          history: [
            {
              timestamp: now,
              status: 'NEW_REQUEST',
              actor: data.shopName,
              notes: 'Delivery request created by shop',
            },
          ],
        };

        set((state) => {
          const updatedShops = state.shops.map((s) => {
            if (s.id === data.shopId) {
              return {
                ...s,
                totalDeliveriesCount: s.totalDeliveriesCount + 1,
                activeRequestsCount: s.activeRequestsCount + 1,
              };
            }
            return s;
          });

          return {
            deliveries: [newDelivery, ...state.deliveries],
            shops: updatedShops,
          };
        });

        return id;
      },

      markReadyForDispatch: (deliveryId, notes) => {
        const now = new Date().toISOString();
        set((state) => ({
          deliveries: state.deliveries.map((d) => {
            if (d.id === deliveryId) {
              return {
                ...d,
                status: 'READY_FOR_DISPATCH',
                updatedAt: now,
                history: [
                  ...d.history,
                  {
                    timestamp: now,
                    status: 'READY_FOR_DISPATCH',
                    actor: 'Central Dispatcher',
                    notes: notes || 'Physical parcel verified & checked in at central hub',
                  },
                ],
              };
            }
            return d;
          }),
        }));
      },

      assignDeliveryToRider: (deliveryId, riderId) => {
        const state = get();
        const rider = state.riders.find((r) => r.id === riderId);
        if (!rider) return;

        const now = new Date().toISOString();

        set((state) => {
          const updatedDeliveries = state.deliveries.map((d) => {
            if (d.id === deliveryId) {
              return {
                ...d,
                assignedRiderId: rider.id,
                assignedRiderName: rider.name,
                status: 'ASSIGNED' as const,
                updatedAt: now,
                history: [
                  ...d.history,
                  {
                    timestamp: now,
                    status: 'ASSIGNED' as const,
                    actor: 'Central Dispatcher',
                    notes: `Assigned to rider ${rider.name}`,
                  },
                ],
              };
            }
            return d;
          });

          const updatedRiders = state.riders.map((r) => {
            if (r.id === riderId) {
              return { ...r, availability: 'BUSY' as const };
            }
            return r;
          });

          return { deliveries: updatedDeliveries, riders: updatedRiders };
        });
      },

      reassignDelivery: (deliveryId, newRiderId) => {
        const state = get();
        const newRider = state.riders.find((r) => r.id === newRiderId);
        if (!newRider) return;

        const now = new Date().toISOString();

        set((state) => {
          const updatedDeliveries = state.deliveries.map((d) => {
            if (d.id === deliveryId) {
              return {
                ...d,
                assignedRiderId: newRider.id,
                assignedRiderName: newRider.name,
                status: 'ASSIGNED' as const,
                updatedAt: now,
                history: [
                  ...d.history,
                  {
                    timestamp: now,
                    status: 'ASSIGNED' as const,
                    actor: 'Central Dispatcher',
                    notes: `Reassigned delivery to rider ${newRider.name}`,
                  },
                ],
              };
            }
            return d;
          });

          const updatedRiders = state.riders.map((r) => {
            if (r.id === newRiderId) {
              return { ...r, availability: 'BUSY' as const };
            }
            return r;
          });

          return { deliveries: updatedDeliveries, riders: updatedRiders };
        });
      },

      confirmReturnParcel: (deliveryId) => {
        const now = new Date().toISOString();
        set((state) => ({
          deliveries: state.deliveries.map((d) => {
            if (d.id === deliveryId) {
              return {
                ...d,
                status: 'RETURNED',
                updatedAt: now,
                history: [
                  ...d.history,
                  {
                    timestamp: now,
                    status: 'RETURNED',
                    actor: 'Central Dispatcher',
                    notes: 'Undelivered parcel returned and received back at central hub',
                  },
                ],
              };
            }
            return d;
          }),
        }));
      },

      riderPickupDelivery: (deliveryId) => {
        const now = new Date().toISOString();
        set((state) => {
          const delivery = state.deliveries.find((d) => d.id === deliveryId);
          if (!delivery) return state;

          return {
            deliveries: state.deliveries.map((d) => {
              if (d.id === deliveryId) {
                return {
                  ...d,
                  status: 'IN_PROGRESS',
                  updatedAt: now,
                  history: [
                    ...d.history,
                    {
                      timestamp: now,
                      status: 'IN_PROGRESS',
                      actor: d.assignedRiderName || 'Rider',
                      notes: 'Parcel collected from dispatch office & en route',
                    },
                  ],
                };
              }
              return d;
            }),
          };
        });
      },

      completeDelivery: (deliveryId, { codCollectedAmount = 0, notes }) => {
        const now = new Date().toISOString();
        const state = get();
        const delivery = state.deliveries.find((d) => d.id === deliveryId);
        if (!delivery || !delivery.assignedRiderId) return;

        const rider = state.riders.find((r) => r.id === delivery.assignedRiderId);
        if (!rider) return;

        // Calculate commission
        let commissionAmount = 0;
        if (rider.paymentModel === 'COMMISSION' && rider.commissionRate) {
          commissionAmount = Math.round(
            (delivery.deliveryCharge * rider.commissionRate) / 100
          );
        }

        const isCod = delivery.paymentType === 'COD';
        const finalCollectedCod = isCod ? codCollectedAmount || delivery.codAmount : 0;

        // New transaction record
        const newTxnId = `TXN-${Math.floor(100 + Math.random() * 900)}`;
        const newTxn: WalletTransaction | null =
          commissionAmount > 0
            ? {
                id: newTxnId,
                riderId: rider.id,
                riderName: rider.name,
                date: now,
                type: 'COMMISSION',
                description: `${rider.commissionRate}% Commission for delivery ${delivery.id}`,
                amount: commissionAmount,
                runningBalance: rider.walletBalance + commissionAmount,
              }
            : null;

        // Cod reconciliation record if COD
        let newCodRec: CodReconciliation | null = null;
        if (isCod) {
          newCodRec = {
            id: `COD-${Math.floor(100 + Math.random() * 900)}`,
            deliveryId: delivery.id,
            riderId: rider.id,
            riderName: rider.name,
            customerName: delivery.customerName,
            shopName: delivery.shopName,
            expectedAmount: delivery.codAmount,
            collectedAmount: finalCollectedCod,
            returnedAmount: 0,
            difference: finalCollectedCod - delivery.codAmount,
            status: 'PENDING',
            notes: notes || 'Collected cash awaiting reconciliation at dispatch office',
            updatedAt: now,
          };
        }

        set((state) => {
          const updatedDeliveries = state.deliveries.map((d) => {
            if (d.id === deliveryId) {
              return {
                ...d,
                status: 'DELIVERED' as const,
                codCollectedAmount: finalCollectedCod,
                codReconciled: !isCod,
                deliveredAt: now,
                updatedAt: now,
                history: [
                  ...d.history,
                  {
                    timestamp: now,
                    status: 'DELIVERED' as const,
                    actor: rider.name,
                    notes:
                      notes ||
                      (isCod
                        ? `Delivered & collected KES ${finalCollectedCod.toLocaleString()} COD`
                        : 'Successfully delivered to customer'),
                  },
                ],
              };
            }
            return d;
          });

          const updatedRiders = state.riders.map((r) => {
            if (r.id === rider.id) {
              const newWallet = r.walletBalance + commissionAmount;
              const newPendingCod = isCod
                ? r.pendingCodCash + finalCollectedCod
                : r.pendingCodCash;

              return {
                ...r,
                walletBalance: newWallet,
                pendingCodCash: newPendingCod,
                totalDeliveries: r.totalDeliveries + 1,
                completedToday: r.completedToday + 1,
                revenueGeneratedToday: r.revenueGeneratedToday + delivery.deliveryCharge,
                commissionEarnedToday: r.commissionEarnedToday + commissionAmount,
                availability: 'AVAILABLE' as const,
              };
            }
            return r;
          });

          const updatedShops = state.shops.map((s) => {
            if (s.id === delivery.shopId) {
              return {
                ...s,
                activeRequestsCount: Math.max(0, s.activeRequestsCount - 1),
              };
            }
            return s;
          });

          return {
            deliveries: updatedDeliveries,
            riders: updatedRiders,
            shops: updatedShops,
            walletTransactions: newTxn
              ? [newTxn, ...state.walletTransactions]
              : state.walletTransactions,
            codReconciliations: newCodRec
              ? [newCodRec, ...state.codReconciliations]
              : state.codReconciliations,
          };
        });
      },

      failDelivery: (deliveryId, reason, failureNotes) => {
        const now = new Date().toISOString();
        set((state) => {
          const delivery = state.deliveries.find((d) => d.id === deliveryId);
          if (!delivery) return state;

          const updatedDeliveries = state.deliveries.map((d) => {
            if (d.id === deliveryId) {
              return {
                ...d,
                status: 'FAILED' as const,
                failureReason: reason,
                failureNotes,
                updatedAt: now,
                history: [
                  ...d.history,
                  {
                    timestamp: now,
                    status: 'FAILED' as const,
                    actor: d.assignedRiderName || 'Rider',
                    notes: `Delivery failed: ${reason.replace(/_/g, ' ')}${
                      failureNotes ? ` - ${failureNotes}` : ''
                    }`,
                  },
                ],
              };
            }
            return d;
          });

          const updatedRiders = state.riders.map((r) => {
            if (r.id === delivery.assignedRiderId) {
              return {
                ...r,
                failedToday: r.failedToday + 1,
                availability: 'AVAILABLE' as const,
              };
            }
            return r;
          });

          return {
            deliveries: updatedDeliveries,
            riders: updatedRiders,
          };
        });
      },

      processCodReconciliation: (reconciliationId, collectedCashHandedOver, notes) => {
        const now = new Date().toISOString();
        set((state) => {
          const rec = state.codReconciliations.find((r) => r.id === reconciliationId);
          if (!rec) return state;

          const diff = collectedCashHandedOver - rec.expectedAmount;
          let status: CodReconciliationStatus = 'RECONCILED';
          if (diff < 0) status = 'SHORTAGE';
          if (diff > 0) status = 'OVERAGE';

          const updatedRecs = state.codReconciliations.map((r) => {
            if (r.id === reconciliationId) {
              return {
                ...r,
                collectedAmount: collectedCashHandedOver,
                difference: diff,
                status,
                notes: notes || r.notes,
                updatedAt: now,
                reconciledBy: 'Central Dispatcher',
              };
            }
            return r;
          });

          // Mark delivery as reconciled
          const updatedDeliveries = state.deliveries.map((d) => {
            if (d.id === rec.deliveryId) {
              return { ...d, codReconciled: true, updatedAt: now };
            }
            return d;
          });

          // Reduce rider pending COD cash
          const updatedRiders = state.riders.map((rider) => {
            if (rider.id === rec.riderId) {
              const newPending = Math.max(0, rider.pendingCodCash - rec.expectedAmount);
              return { ...rider, pendingCodCash: newPending };
            }
            return rider;
          });

          return {
            codReconciliations: updatedRecs,
            deliveries: updatedDeliveries,
            riders: updatedRiders,
          };
        });
      },

      addRider: (riderData) => {
        const id = `RIDER-${Math.floor(100 + Math.random() * 900)}`;
        const newRider: Rider = {
          ...riderData,
          id,
          walletBalance: 0,
          pendingCodCash: 0,
          totalDeliveries: 0,
          completedToday: 0,
          failedToday: 0,
          revenueGeneratedToday: 0,
          commissionEarnedToday: 0,
          bonusesEarnedToday: 0,
          joinedDate: new Date().toISOString().split('T')[0],
        };

        set((state) => ({ riders: [...state.riders, newRider] }));
      },

      updateRider: (riderId, updates) => {
        set((state) => ({
          riders: state.riders.map((r) => (r.id === riderId ? { ...r, ...updates } : r)),
        }));
      },

      toggleRiderStatus: (riderId) => {
        set((state) => ({
          riders: state.riders.map((r) => {
            if (r.id === riderId) {
              const newStatus: RiderStatus = r.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
              return {
                ...r,
                status: newStatus,
                availability: newStatus === 'SUSPENDED' ? 'OFFLINE' : 'AVAILABLE',
              };
            }
            return r;
          }),
        }));
      },

      adjustRiderWallet: (riderId, type, amount, description) => {
        const now = new Date().toISOString();
        set((state) => {
          const rider = state.riders.find((r) => r.id === riderId);
          if (!rider) return state;

          const newBalance = rider.walletBalance + amount;
          const newTxn: WalletTransaction = {
            id: `TXN-${Math.floor(100 + Math.random() * 900)}`,
            riderId: rider.id,
            riderName: rider.name,
            date: now,
            type,
            description,
            amount,
            runningBalance: newBalance,
          };

          const updatedRiders = state.riders.map((r) => {
            if (r.id === riderId) {
              return {
                ...r,
                walletBalance: newBalance,
                ...(type === 'BONUS' && amount > 0
                  ? { bonusesEarnedToday: r.bonusesEarnedToday + amount }
                  : {}),
              };
            }
            return r;
          });

          return {
            riders: updatedRiders,
            walletTransactions: [newTxn, ...state.walletTransactions],
          };
        });
      },

      toggleBonusRule: (ruleId) => {
        set((state) => ({
          bonusRules: state.bonusRules.map((b) =>
            b.id === ruleId ? { ...b, isEnabled: !b.isEnabled } : b
          ),
        }));
      },

      addBonusRule: (ruleData) => {
        const id = `BONUS-${Math.floor(10 + Math.random() * 90)}`;
        set((state) => ({
          bonusRules: [...state.bonusRules, { ...ruleData, id }],
        }));
      },

      updateBonusRule: (ruleId, updates) => {
        set((state) => ({
          bonusRules: state.bonusRules.map((b) =>
            b.id === ruleId ? { ...b, ...updates } : b
          ),
        }));
      },

      triggerRiderBonus: (riderId, bonusRuleId) => {
        const state = get();
        const rider = state.riders.find((r) => r.id === riderId);
        const rule = state.bonusRules.find((b) => b.id === bonusRuleId);
        if (!rider || !rule) return;

        get().adjustRiderWallet(
          rider.id,
          'BONUS',
          rule.bonusAmount,
          `Bonus Awarded: ${rule.title}`
        );
      },

      executeDailyClosing: (notes, acknowledgeDiscrepancy = false) => {
        const now = new Date().toISOString();
        const state = get();

        const totalDel = state.deliveries.length;
        const completed = state.deliveries.filter((d) => d.status === 'DELIVERED').length;
        const failed = state.deliveries.filter((d) => d.status === 'FAILED').length;
        const returned = state.deliveries.filter((d) => d.status === 'RETURNED').length;

        const totalRev = state.deliveries
          .filter((d) => d.status === 'DELIVERED')
          .reduce((sum, d) => sum + d.deliveryCharge, 0);

        const codExpected = state.deliveries
          .filter((d) => d.paymentType === 'COD' && d.status === 'DELIVERED')
          .reduce((sum, d) => sum + d.codAmount, 0);

        const codCollected = state.codReconciliations.reduce(
          (sum, c) => sum + c.collectedAmount,
          0
        );

        const codReconciledTotal = state.codReconciliations
          .filter((c) => c.status === 'RECONCILED')
          .reduce((sum, c) => sum + c.collectedAmount, 0);

        const totalCommissions = state.riders.reduce(
          (sum, r) => sum + r.commissionEarnedToday,
          0
        );

        const totalBonuses = state.riders.reduce(
          (sum, r) => sum + r.bonusesEarnedToday,
          0
        );

        const shortage = state.codReconciliations
          .filter((c) => c.difference < 0)
          .reduce((sum, c) => sum + Math.abs(c.difference), 0);

        const overage = state.codReconciliations
          .filter((c) => c.difference > 0)
          .reduce((sum, c) => sum + c.difference, 0);

        const updatedClosing: DailyClosing = {
          id: `CLOSE-${now.split('T')[0]}`,
          date: now.split('T')[0],
          totalDeliveries: totalDel,
          completedDeliveries: completed,
          failedDeliveries: failed,
          returnedParcels: returned,
          totalRevenue: totalRev,
          totalCodExpected: codExpected,
          totalCodCollected: codCollected,
          totalCodReconciled: codReconciledTotal,
          codShortage: shortage,
          codOverage: overage,
          totalCommissions,
          totalBonuses,
          isClosed: true,
          closedAt: now,
          closedBy: 'Central Dispatcher',
          discrepancyAcknowledged: acknowledgeDiscrepancy,
          notes,
        };

        set({ dailyClosing: updatedClosing });
      },

      resetToInitialData: () => {
        set({
          shops: INITIAL_SHOPS,
          riders: INITIAL_RIDERS,
          deliveries: INITIAL_DELIVERIES,
          bonusRules: INITIAL_BONUS_RULES,
          walletTransactions: INITIAL_TRANSACTIONS,
          codReconciliations: INITIAL_COD_RECONCILIATIONS,
          dailyClosing: INITIAL_DAILY_CLOSING,
        });
      },
    }),
    {
      name: 'homage-logistics-storage',
    }
  )
);
