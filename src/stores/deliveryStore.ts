import { create } from 'zustand';
import { Delivery, CreateDeliveryDTO, DeliveryStatus, FailureReason } from '../features/deliveries/types/delivery';
import { INITIAL_DELIVERIES } from '../services/mockData';
import { generateReference } from '../utils/reference';

interface DeliveryState {
  deliveries: Delivery[];
  addDelivery: (dto: CreateDeliveryDTO) => Delivery;
  updateStatus: (
    id: string,
    status: DeliveryStatus,
    actor: string,
    notes?: string,
    extra?: {
      assignedRiderId?: string;
      assignedRiderName?: string;
      failureReason?: FailureReason;
      codCollectedAmount?: number;
    }
  ) => void;
  markCodReconciled: (deliveryIds: string[]) => void;
  getDeliveryById: (id: string) => Delivery | undefined;
}

export const useDeliveryStore = create<DeliveryState>((set, get) => ({
  deliveries: INITIAL_DELIVERIES,

  addDelivery: (dto) => {
    const id = `DEL-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowISO = new Date().toISOString();
    const referenceNo = generateReference('DLV');
    const returnParcelReferenceNo = dto.hasReturnParcel ? generateReference('PCL') : undefined;

    const newDelivery: Delivery = {
      ...dto,
      id,
      referenceNo,
      returnParcelReferenceNo,
      status: 'NEW_REQUEST',
      codReconciled: false,
      createdAt: nowISO,
      updatedAt: nowISO,
      history: [
        {
          timestamp: nowISO,
          status: 'NEW_REQUEST',
          actor: `Shop (${dto.shopName})`,
          notes: dto.notes || 'Order requested',
        },
      ],
    };

    set((state) => ({
      deliveries: [newDelivery, ...state.deliveries],
    }));

    return newDelivery;
  },

  updateStatus: (id, status, actor, notes, extra) => {
    const nowISO = new Date().toISOString();
    set((state) => ({
      deliveries: state.deliveries.map((del) => {
        if (del.id !== id && del.referenceNo !== id) return del;

        const updatedHistory = [
          ...del.history,
          {
            timestamp: nowISO,
            status,
            actor,
            notes: notes || extra?.failureReason || extra?.assignedRiderName,
          },
        ];

        return {
          ...del,
          status,
          updatedAt: nowISO,
          ...(status === 'DELIVERED' ? { deliveredAt: nowISO } : {}),
          ...(extra?.assignedRiderId ? { assignedRiderId: extra.assignedRiderId } : {}),
          ...(extra?.assignedRiderName ? { assignedRiderName: extra.assignedRiderName } : {}),
          ...(extra?.failureReason ? { failureReason: extra.failureReason } : {}),
          ...(notes && status === 'FAILED' ? { failureNotes: notes } : {}),
          ...(extra?.codCollectedAmount !== undefined ? { codCollectedAmount: extra.codCollectedAmount } : {}),
          history: updatedHistory,
        };
      }),
    }));
  },

  markCodReconciled: (deliveryIds) => {
    set((state) => ({
      deliveries: state.deliveries.map((del) =>
        deliveryIds.includes(del.id) || (del.referenceNo && deliveryIds.includes(del.referenceNo))
          ? { ...del, codReconciled: true }
          : del
      ),
    }));
  },

  getDeliveryById: (id) =>
    get().deliveries.find((d) => d.id === id || d.referenceNo === id),
}));
