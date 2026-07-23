import React, { useState } from 'react';
import { useLogisticsStore } from '../../store/useLogisticsStore';
import { Delivery, FailureReason } from '../../types';
import { DeliveryDetailModal } from '../common/DeliveryDetailModal';
import { ReferenceBadge } from '../common/ReferenceBadge';
import { formatReference } from '../../utils/reference';
import { AppSelect } from '../common/AppSelect';
import {
  Bike,
  Package,
  CheckCircle2,
  XCircle,
  Banknote,
  Wallet,
  Clock,
  Phone,
  MapPin,
  Building2,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  RotateCcw,
  Eye,
  ShieldAlert,
  Calendar,
} from 'lucide-react';
import { AppCurrencyInput, AppTextArea } from '../inputs';

export const RiderPortal: React.FC = () => {
  const {
    riders,
    activeRiderId,
    deliveries,
    walletTransactions,
    riderPickupDelivery,
    completeDelivery,
    failDelivery,
    updateRider,
  } = useLogisticsStore();

  const currentRider =
    riders.find((r) => r.id === activeRiderId) || riders[0] || null;

  const assignedDeliveries = deliveries.filter(
    (d) => d.assignedRiderId === currentRider?.id
  );

  const activeTasks = assignedDeliveries.filter(
    (d) => d.status === 'ASSIGNED' || d.status === 'IN_PROGRESS'
  );

  const completedTasks = assignedDeliveries.filter(
    (d) => d.status === 'DELIVERED'
  );

  const failedTasks = assignedDeliveries.filter((d) => d.status === 'FAILED');

  const riderTransactions = walletTransactions.filter(
    (t) => t.riderId === currentRider?.id
  );

  // Modals state
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(
    null
  );
  const [completeModalDelivery, setCompleteModalDelivery] =
    useState<Delivery | null>(null);
  const [failModalDelivery, setFailModalDelivery] = useState<Delivery | null>(
    null
  );

  // Complete Delivery Form
  const [codCollected, setCodCollected] = useState<number>(0);
  const [completionNotes, setCompletionNotes] = useState('');

  // Fail Delivery Form
  const [failureReason, setFailureReason] =
    useState<FailureReason>('CUSTOMER_NOT_AVAILABLE');
  const [failureNotes, setFailureNotes] = useState('');

  const openCompleteModal = (delivery: Delivery) => {
    setCompleteModalDelivery(delivery);
    setCodCollected(delivery.codAmount || 0);
    setCompletionNotes('');
  };

  const handleCompleteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!completeModalDelivery) return;

    completeDelivery(completeModalDelivery.id, {
      codCollectedAmount: Number(codCollected),
      notes: completionNotes.trim() || undefined,
    });

    setCompleteModalDelivery(null);
  };

  const handleFailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!failModalDelivery) return;

    failDelivery(failModalDelivery.id, failureReason, failureNotes.trim());
    setFailModalDelivery(null);
  };

  if (!currentRider) {
    return (
      <div className="p-8 text-center text-slate-500">No rider selected.</div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Rider Terminal Banner */}
      <div className="bg-slate-900 rounded-2xl text-white p-6 shadow-xl relative overflow-hidden border border-slate-800">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-8 w-64 h-64 bg-lime-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-lime-400 text-slate-950 flex items-center justify-center font-black shadow-lg shadow-lime-400/20">
              <Bike className="w-8 h-8 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-white">{currentRider.name}</h1>
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                    currentRider.status === 'ACTIVE'
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                  }`}
                >
                  {currentRider.status}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-3">
                <span>{currentRider.phone}</span>
                <span>•</span>
                <span className="text-lime-400 font-semibold">
                  {currentRider.paymentModel === 'COMMISSION'
                    ? `${currentRider.commissionRate}% Commission Rate`
                    : `Monthly Salary KES ${currentRider.monthlySalary?.toLocaleString()}`}
                </span>
              </p>
            </div>
          </div>

          {/* Availability Toggle */}
          <div className="flex items-center gap-2 bg-slate-800/80 p-1.5 rounded-xl border border-slate-700">
            <span className="text-xs text-slate-400 font-medium px-2">Status:</span>
            <div className="w-36">
              <AppSelect
                options={[
                  { value: 'AVAILABLE', label: 'AVAILABLE' },
                  { value: 'BUSY', label: 'BUSY' },
                  { value: 'OFFLINE', label: 'OFFLINE' },
                ]}
                value={currentRider.availability}
                onChange={(val) =>
                  updateRider(currentRider.id, {
                    availability: val as any,
                  })
                }
                isSearchable={false}
              />
            </div>
          </div>
        </div>

        {/* Quick KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800/80">
          <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700/50">
            <p className="text-[11px] text-slate-400 font-medium">Pending COD Pouch Cash</p>
            <p className="text-lg font-black text-amber-400 mt-0.5">
              KES {currentRider.pendingCodCash.toLocaleString()}
            </p>
          </div>

          <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700/50">
            <p className="text-[11px] text-slate-400 font-medium">Today's Commission</p>
            <p className="text-lg font-black text-lime-400 mt-0.5">
              KES {currentRider.commissionEarnedToday.toLocaleString()}
            </p>
          </div>

          <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700/50">
            <p className="text-[11px] text-slate-400 font-medium">Completed Today</p>
            <p className="text-lg font-black text-white mt-0.5">
              {currentRider.completedToday}{' '}
              <span className="text-xs text-slate-500 font-normal">deliveries</span>
            </p>
          </div>

          <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700/50">
            <p className="text-[11px] text-slate-400 font-medium">Wallet Balance</p>
            <p className="text-lg font-black text-white mt-0.5">
              KES {currentRider.walletBalance.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Physical Cash Pouch Alert */}
      {currentRider.pendingCodCash > 0 && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-900 flex items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold shrink-0">
              <Banknote className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-slate-900">
                Physical COD Cash Held in Pouch
              </h4>
              <p className="text-xs text-slate-600 mt-0.5">
                You currently have{' '}
                <span className="font-extrabold text-slate-900">
                  KES {currentRider.pendingCodCash.toLocaleString()}
                </span>{' '}
                in cash collected from customers. Hand over to central dispatch office at end of shift.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Active Delivery Tasks Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Package className="w-5 h-5 text-slate-700" />
            Active Delivery Queue
          </h2>
          <span className="px-3 py-1 rounded-full bg-slate-900 text-lime-400 font-extrabold text-xs">
            {activeTasks.length} Active Tasks
          </span>
        </div>

        {activeTasks.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
            <p className="font-bold text-slate-800 text-sm">No pending tasks in your queue</p>
            <p className="text-xs text-slate-400 mt-1">
              You are currently clear! Check with central dispatch for new parcel assignments.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeTasks.map((delivery) => (
              <div
                key={delivery.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 hover:border-slate-300 transition"
              >
                {/* Header info */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <ReferenceBadge
                      referenceNo={
                        delivery.referenceNo ||
                        formatReference('DLV', delivery.id, delivery.createdAt)
                      }
                      size="sm"
                    />
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        delivery.status === 'ASSIGNED'
                          ? 'bg-indigo-100 text-indigo-800'
                          : 'bg-purple-100 text-purple-800'
                      }`}
                    >
                      {delivery.status === 'ASSIGNED'
                        ? 'Assigned (Needs Pickup)'
                        : 'In Progress (En Route)'}
                    </span>
                  </div>

                  <span className="font-black text-lime-700 bg-lime-100 px-2.5 py-0.5 rounded text-xs">
                    Fee: KES {delivery.deliveryCharge}
                  </span>
                </div>

                {/* Logistics breakdown */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <p className="text-[10px] uppercase font-bold text-slate-400">
                      PICKUP FROM DISPATCH / SHOP
                    </p>
                    <p className="font-bold text-slate-900">{delivery.shopName}</p>
                    <p className="text-slate-500">{delivery.shopPhone}</p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <p className="text-[10px] uppercase font-bold text-slate-400">
                      CUSTOMER & DESTINATION
                    </p>
                    <p className="font-bold text-slate-900">{delivery.customerName}</p>
                    <p className="text-slate-500">{delivery.customerPhone}</p>
                    <p className="font-medium text-slate-800 mt-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      {delivery.destination}
                    </p>
                  </div>
                </div>

                {/* COD & Special Instructions */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 bg-slate-900 text-white p-3 rounded-xl text-xs">
                  <div>
                    <span className="text-slate-400 font-medium">Payment Type: </span>
                    <span className="font-bold text-lime-400">
                      {delivery.paymentType === 'COD'
                        ? `COD Collection Required: KES ${delivery.codAmount.toLocaleString()}`
                        : 'Prepaid Delivery (No Cash Collection)'}
                    </span>
                  </div>
                  {delivery.hasReturnParcel && (
                    <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-bold text-[10px]">
                      Return Parcel attached
                    </span>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    onClick={() => setSelectedDelivery(delivery)}
                    className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs inline-flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>View Details</span>
                  </button>

                  <div className="flex items-center gap-2">
                    {delivery.status === 'ASSIGNED' && (
                      <button
                        onClick={() => riderPickupDelivery(delivery.id)}
                        className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs inline-flex items-center gap-1.5 transition cursor-pointer shadow-md"
                      >
                        <Package className="w-4 h-4" />
                        <span>Pick Up Parcel from Hub</span>
                      </button>
                    )}

                    {delivery.status === 'IN_PROGRESS' && (
                      <>
                        <button
                          onClick={() => setFailModalDelivery(delivery)}
                          className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs inline-flex items-center gap-1 transition cursor-pointer"
                        >
                          <XCircle className="w-4 h-4" />
                          <span>Report Failure</span>
                        </button>

                        <button
                          onClick={() => openCompleteModal(delivery)}
                          className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs inline-flex items-center gap-1.5 transition cursor-pointer shadow-lg shadow-emerald-600/20"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Mark Delivered</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Wallet Ledger & Transaction History */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Wallet className="w-5 h-5 text-slate-700" />
              Rider Wallet Ledger & Audit History
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Permanent audit trail of all commissions, bonuses, and adjustments
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400 block font-medium">Balance</span>
            <span className="text-xl font-black text-slate-900">
              KES {currentRider.walletBalance.toLocaleString()}
            </span>
          </div>
        </div>

        {riderTransactions.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-4">
            No wallet transactions recorded yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {riderTransactions.map((tx) => (
              <div
                key={tx.id}
                className="py-3 flex items-center justify-between text-xs gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                        tx.type === 'COMMISSION'
                          ? 'bg-lime-100 text-lime-800'
                          : tx.type === 'BONUS'
                          ? 'bg-purple-100 text-purple-800'
                          : tx.type === 'SALARY'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {tx.type}
                    </span>
                    <span className="font-bold text-slate-900">{tx.description}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    {new Date(tx.date).toLocaleString()}
                  </span>
                </div>

                <div className="text-right">
                  <span
                    className={`font-black text-sm block ${
                      tx.amount >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {tx.amount >= 0 ? `+KES ${tx.amount}` : `-KES ${Math.abs(tx.amount)}`}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Bal: KES {tx.runningBalance.toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Complete Delivery Modal */}
      {completeModalDelivery && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden">
            <div className="bg-emerald-700 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6" />
                <h3 className="font-extrabold text-base">Confirm Delivery Completion</h3>
              </div>
              <button
                onClick={() => setCompleteModalDelivery(null)}
                className="text-emerald-200 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCompleteSubmit} className="p-6 space-y-4">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                <p className="font-bold text-slate-900 flex items-center gap-2">
                  <ReferenceBadge
                    referenceNo={
                      completeModalDelivery.referenceNo ||
                      formatReference(
                        'DLV',
                        completeModalDelivery.id,
                        completeModalDelivery.createdAt
                      )
                    }
                    size="sm"
                  />
                  <span>— {completeModalDelivery.customerName}</span>
                </p>
                <p className="text-slate-600">{completeModalDelivery.destination}</p>
              </div>

              {completeModalDelivery.paymentType === 'COD' ? (
                <div>
                  <AppCurrencyInput
                    label="COD Cash Amount Collected from Customer (KES)"
                    required
                    value={codCollected}
                    onChange={(e) => setCodCollected(Number(e.target.value))}
                    variant="outlined"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Expected COD: KES {completeModalDelivery.codAmount.toLocaleString()}
                  </p>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-medium">
                  Prepaid Order: No COD collection required from customer.
                </div>
              )}

              <AppTextArea
                label="Delivery Notes / Confirmation details"
                rows={2}
                placeholder="e.g. Handed parcel to recipient directly at reception."
                value={completionNotes}
                onChange={(e) => setCompletionNotes(e.target.value)}
                variant="outlined"
              />

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCompleteModalDelivery(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  onClick={handleCompleteSubmit}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs transition cursor-pointer"
                >
                  Confirm & Finalize
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fail Delivery Modal */}
      {failModalDelivery && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden">
            <div className="bg-rose-700 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-6 h-6" />
                <h3 className="font-extrabold text-base">Report Delivery Failure</h3>
              </div>
              <button
                onClick={() => setFailModalDelivery(null)}
                className="text-rose-200 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFailSubmit} className="p-6 space-y-4">
              <div>
                <AppSelect
                  label="Select Reason for Failure *"
                  options={[
                    { value: 'CUSTOMER_NOT_AVAILABLE', label: 'Customer Not Available' },
                    { value: 'WRONG_ADDRESS', label: 'Wrong Address / Location' },
                    { value: 'REFUSED', label: 'Customer Refused Package' },
                  ]}
                  value={failureReason}
                  onChange={(val) => setFailureReason(val as FailureReason)}
                  isSearchable={false}
                />
              </div>

              <AppTextArea
                label="Additional Explanation"
                rows={2}
                required
                placeholder="e.g. Called customer 3 times with no answer."
                value={failureNotes}
                onChange={(e) => setFailureNotes(e.target.value)}
                variant="outlined"
              />

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
                <RotateCcw className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                <span>
                  This undelivered parcel will be flagged for return back to central dispatch hub.
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFailModalDelivery(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs transition cursor-pointer"
                >
                  Submit Failure Log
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
