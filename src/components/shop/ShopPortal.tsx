import React, { useState } from 'react';
import { useLogisticsStore } from '../../store/useLogisticsStore';
import { Delivery, DeliveryType, PaymentType } from '../../types';
import { DeliveryDetailModal } from '../common/DeliveryDetailModal';
import { AppSelect } from '../common/AppSelect';
import { handleDeliveryRequestNotifications } from '../../services/backend/DeliveryNotificationHelper';
import {
  Plus,
  Store,
  Package,
  Clock,
  CheckCircle2,
  AlertCircle,
  Truck,
  RotateCcw,
  Search,
  Building2,
  MapPin,
  Phone,
  ArrowRight,
  FileText,
  Banknote,
  ChevronRight,
  Eye,
} from 'lucide-react';
import {
  AppInput,
  AppPhoneInput,
  AppCurrencyInput,
  AppSearchInput,
  AppTextArea,
} from '../inputs';

export const ShopPortal: React.FC = () => {
  const { shops, activeShopId, deliveries, createDeliveryRequest } =
    useLogisticsStore();

  const currentShop =
    shops.find((s) => s.id === activeShopId) || shops[0] || null;

  const shopDeliveries = deliveries.filter(
    (d) => d.shopId === currentShop?.id
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(
    null
  );
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [destination, setDestination] = useState('');
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('WITHIN_CBD');
  const [deliveryCharge, setDeliveryCharge] = useState<number>(250);
  const [paymentType, setPaymentType] = useState<PaymentType>('COD');
  const [codAmount, setCodAmount] = useState<number>(1500);
  const [hasReturnParcel, setHasReturnParcel] = useState(false);
  const [returnParcelNotes, setReturnParcelNotes] = useState('');
  const [notes, setNotes] = useState('');

  const handleDeliveryTypeChange = (type: DeliveryType) => {
    setDeliveryType(type);
    if (type === 'WITHIN_CBD') {
      setDeliveryCharge(250);
    } else {
      setDeliveryCharge(450);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentShop) return;

    if (!customerName.trim() || !customerPhone.trim() || !destination.trim()) {
      alert('Please fill in all required customer details.');
      return;
    }

    setShowConfirmDialog(true);
  };

  const handleConfirmSendRequest = async () => {
    if (!currentShop) return;

    const newDelivery = createDeliveryRequest({
      shopId: currentShop.id,
      shopName: currentShop.name,
      shopPhone: currentShop.phone,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      destination: destination.trim(),
      deliveryType,
      deliveryCharge: Number(deliveryCharge),
      paymentType,
      codAmount: paymentType === 'COD' ? Number(codAmount) : 0,
      hasReturnParcel,
      returnParcelNotes: hasReturnParcel ? returnParcelNotes.trim() : undefined,
      notes: notes.trim() || undefined,
    });

    if (newDelivery) {
      await handleDeliveryRequestNotifications(newDelivery as any, currentShop.name, destination.trim());
    }

    // Reset Form & Dialogs
    setCustomerName('');
    setCustomerPhone('');
    setDestination('');
    setNotes('');
    setReturnParcelNotes('');
    setHasReturnParcel(false);
    setShowConfirmDialog(false);
    setIsModalOpen(false);
  };

  const filteredDeliveries = shopDeliveries.filter((d) => {
    const matchesFilter =
      filterStatus === 'ALL' || d.status === filterStatus;
    const matchesSearch =
      d.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.destination.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const newCount = shopDeliveries.filter((d) => d.status === 'NEW_REQUEST').length;
  const readyCount = shopDeliveries.filter((d) => d.status === 'READY_FOR_DISPATCH').length;
  const inTransitCount = shopDeliveries.filter(
    (d) => d.status === 'ASSIGNED' || d.status === 'IN_PROGRESS'
  ).length;
  const deliveredCount = shopDeliveries.filter((d) => d.status === 'DELIVERED').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Shop Info & Action Header */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-slate-900 text-lime-400 flex items-center justify-center font-bold shadow-md">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-slate-900">
                {currentShop?.name || 'Shop Portal'}
              </h1>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                Registered Merchant
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-3">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {currentShop?.address}
              </span>
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                {currentShop?.phone}
              </span>
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="w-full md:w-auto px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-lime-400 font-bold text-sm flex items-center justify-center gap-2 transition shadow-lg shadow-slate-900/10 cursor-pointer"
        >
          <Plus className="w-5 h-5 stroke-[2.5]" />
          <span>New Delivery Request</span>
        </button>
      </div>

      {/* Operational Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Awaiting Dispatch Receipt</p>
            <p className="text-2xl font-black text-slate-900 mt-1">{newCount}</p>
            <p className="text-[11px] text-amber-600 font-medium mt-0.5">Handover at hub pending</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Verified at Hub</p>
            <p className="text-2xl font-black text-slate-900 mt-1">{readyCount}</p>
            <p className="text-[11px] text-blue-600 font-medium mt-0.5">Ready for rider assignment</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold">
            <Package className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">In Transit with Rider</p>
            <p className="text-2xl font-black text-slate-900 mt-1">{inTransitCount}</p>
            <p className="text-[11px] text-purple-600 font-medium mt-0.5">Rider on delivery route</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center font-bold">
            <Truck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Delivered Successfully</p>
            <p className="text-2xl font-black text-slate-900 mt-1">{deliveredCount}</p>
            <p className="text-[11px] text-emerald-600 font-medium mt-0.5">Completed deliveries</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Deliveries Table & Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {/* Table Toolbar */}
        <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50/50">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <h2 className="font-extrabold text-slate-900 text-base">
              Delivery Requests
            </h2>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700 font-bold">
              {shopDeliveries.length}
            </span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* Search Input */}
            <div className="w-full sm:w-64">
              <AppSearchInput
                placeholder="Search DLV-..., customer..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onClear={() => setSearchQuery('')}
                variant="outlined"
              />
            </div>

            {/* Filter Dropdown */}
            <div className="w-44">
              <AppSelect
                options={[
                  { value: 'ALL', label: 'All Statuses' },
                  { value: 'NEW_REQUEST', label: 'New Request' },
                  { value: 'READY_FOR_DISPATCH', label: 'Ready for Dispatch' },
                  { value: 'ASSIGNED', label: 'Assigned' },
                  { value: 'IN_PROGRESS', label: 'In Progress' },
                  { value: 'DELIVERED', label: 'Delivered' },
                  { value: 'FAILED', label: 'Failed' },
                  { value: 'RETURNED', label: 'Returned' },
                ]}
                value={filterStatus}
                onChange={(val) => setFilterStatus(String(val))}
                isSearchable={false}
              />
            </div>
          </div>
        </div>

        {/* Deliveries List */}
        {filteredDeliveries.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="font-bold text-slate-700 text-sm">No delivery requests found</p>
            <p className="text-xs text-slate-400 mt-1">
              Click "+ New Delivery Request" above to dispatch your first parcel!
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 uppercase text-[11px] font-bold tracking-wider border-b border-slate-200">
                  <th className="py-3 px-4">Tracking ID</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Destination</th>
                  <th className="py-3 px-4">Type / Charge</th>
                  <th className="py-3 px-4">Payment & COD</th>
                  <th className="py-3 px-4">Assigned Rider</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                {filteredDeliveries.map((delivery) => (
                  <tr key={delivery.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4">
                      <span className="font-extrabold text-slate-900 block">
                        {delivery.id}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(delivery.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{delivery.customerName}</p>
                      <p className="text-[11px] text-slate-500">{delivery.customerPhone}</p>
                    </td>
                    <td className="py-3.5 px-4 max-w-[180px] truncate" title={delivery.destination}>
                      {delivery.destination}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-800">
                        {delivery.deliveryType === 'WITHIN_CBD' ? 'CBD' : 'Outside CBD'}
                      </span>
                      <span className="block text-lime-600 font-bold">
                        KES {delivery.deliveryCharge.toLocaleString()}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          delivery.paymentType === 'COD'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {delivery.paymentType === 'COD' ? 'COD' : 'PAID'}
                      </span>
                      {delivery.paymentType === 'COD' && (
                        <span className="block text-slate-900 font-extrabold text-xs mt-0.5">
                          KES {delivery.codAmount.toLocaleString()}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {delivery.assignedRiderName ? (
                        <span className="font-bold text-slate-900">
                          {delivery.assignedRiderName}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          delivery.status === 'NEW_REQUEST'
                            ? 'bg-amber-500/10 text-amber-600 border border-amber-200'
                            : delivery.status === 'READY_FOR_DISPATCH'
                            ? 'bg-blue-500/10 text-blue-600 border border-blue-200'
                            : delivery.status === 'ASSIGNED'
                            ? 'bg-indigo-500/10 text-indigo-600 border border-indigo-200'
                            : delivery.status === 'IN_PROGRESS'
                            ? 'bg-purple-500/10 text-purple-600 border border-purple-200'
                            : delivery.status === 'DELIVERED'
                            ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-200'
                            : delivery.status === 'FAILED'
                            ? 'bg-rose-500/10 text-rose-600 border border-rose-200'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {delivery.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setSelectedDelivery(delivery)}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs inline-flex items-center gap-1 transition cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Details</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* New Delivery Request Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden my-8">
            <div className="bg-slate-900 text-white p-6 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-lime-400 text-slate-950 flex items-center justify-center font-bold">
                  <Plus className="w-6 h-6 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-white">
                    Create Delivery Request
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    For shop: <span className="text-white font-semibold">{currentShop?.name}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white font-bold text-xl px-2"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {/* Customer Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <AppInput
                  label="Customer Name"
                  required
                  placeholder="e.g. Alice Wanjiru"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  variant="outlined"
                />
                <AppPhoneInput
                  label="Customer Phone"
                  required
                  placeholder="e.g. +254 712 345 678"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  variant="outlined"
                />
              </div>

              {/* Destination Address */}
              <AppInput
                label="Destination Address"
                required
                placeholder="e.g. Westlands, Mpaka Plaza 2nd Floor"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                variant="outlined"
              />

              {/* Delivery Type & Charge */}
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <AppSelect
                    label="Delivery Type"
                    options={[
                      { value: 'WITHIN_CBD', label: 'Within CBD (KES 250)' },
                      { value: 'OUTSIDE_CBD', label: 'Outside CBD (KES 450)' },
                    ]}
                    value={deliveryType}
                    onChange={(val) => handleDeliveryTypeChange(val as DeliveryType)}
                    isSearchable={false}
                  />
                </div>
                <AppCurrencyInput
                  label="Delivery Charge (KES)"
                  value={deliveryCharge}
                  onChange={(e) => setDeliveryCharge(Number(e.target.value))}
                  variant="outlined"
                />
              </div>

              {/* Payment Type & COD */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">Payment Type</span>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 cursor-pointer">
                      <input
                        type="radio"
                        name="paymentType"
                        value="COD"
                        checked={paymentType === 'COD'}
                        onChange={() => setPaymentType('COD')}
                        className="accent-slate-900"
                      />
                      Cash on Delivery (COD)
                    </label>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 cursor-pointer">
                      <input
                        type="radio"
                        name="paymentType"
                        value="PAID"
                        checked={paymentType === 'PAID'}
                        onChange={() => setPaymentType('PAID')}
                        className="accent-slate-900"
                      />
                      Prepaid
                    </label>
                  </div>
                </div>

                {paymentType === 'COD' && (
                  <AppCurrencyInput
                    label="COD Collection Amount (KES)"
                    required
                    value={codAmount}
                    onChange={(e) => setCodAmount(Number(e.target.value))}
                    variant="outlined"
                  />
                )}
              </div>

              {/* Return Parcel Checkbox */}
              <div className="p-3 bg-amber-500/5 rounded-xl border border-amber-200 space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasReturnParcel}
                    onChange={(e) => setHasReturnParcel(e.target.checked)}
                    className="w-4 h-4 accent-slate-900 rounded"
                  />
                  <span>Includes Return Parcel to Shop</span>
                </label>
                {hasReturnParcel && (
                  <AppInput
                    placeholder="Details about return parcel (e.g. Size swap return)"
                    value={returnParcelNotes}
                    onChange={(e) => setReturnParcelNotes(e.target.value)}
                    variant="outlined"
                  />
                )}
              </div>

              {/* Notes */}
              <AppTextArea
                label="Delivery Notes / Special Instructions"
                rows={2}
                placeholder="e.g. Fragile package. Call customer on arrival."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                variant="outlined"
              />

              {/* Actions */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:text-slate-900 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-lime-400 font-extrabold text-xs transition shadow-md cursor-pointer"
                >
                  Submit Request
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

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[var(--bg-surface)] rounded-[28px] p-5 shadow-2xl max-w-xs sm:max-w-sm w-full space-y-4 animate-in fade-in zoom-in-95 duration-150 border border-slate-200/80">
            <div className="flex items-center gap-3 text-indigo-600 dark:text-indigo-400">
              <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-950/80 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5 stroke-[2.2]" />
              </div>
              <h3 className="text-base font-bold text-[var(--text-main)] leading-tight">
                Confirm Delivery Request
              </h3>
            </div>

            <div className="space-y-2 text-xs text-[var(--text-muted)] leading-relaxed">
              <p>
                You are about to send this delivery request to the Dispatcher.
              </p>
              <p className="font-medium text-[var(--text-main)]">
                The Dispatcher will review and assign a rider.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmDialog(false)}
                className="px-4 py-2 rounded-full text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSendRequest}
                className="px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-semibold text-xs shadow-sm transition-all cursor-pointer"
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
