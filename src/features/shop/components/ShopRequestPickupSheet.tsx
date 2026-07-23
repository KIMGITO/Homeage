import React, { useState } from 'react';
import { BottomSheet } from '../../../components/mobile/BottomSheet';
import { DeliveryType, PaymentType } from '../../deliveries/types/delivery';
import { User, MapPin, Banknote, RotateCcw, AlertCircle } from 'lucide-react';
import { nativeService } from '../../../services/nativeService';
import { LocationSearch } from '../../location/components/LocationSearch';
import { PriceSuggestion } from '../../location/components/PriceSuggestion';
import { UnknownLocationCard } from '../../location/components/UnknownLocationCard';
import { DeliveryLocation } from '../../location/types/location';
import { useLocationStore } from '../../location/stores/locationStore';
import { handleDeliveryRequestNotifications } from '../../../services/backend/DeliveryNotificationHelper';
import {
  AppInput,
  AppPhoneInput,
  AppCurrencyInput,
  AppTextArea,
} from '../../../components/inputs';

interface ShopRequestPickupSheetProps {
  isOpen: boolean;
  onClose: () => void;
  shopName: string;
  shopId: string;
  shopPhone: string;
  onSubmitDelivery: (data: {
    shopId: string;
    shopName: string;
    shopPhone: string;
    customerName: string;
    customerPhone: string;
    destination: string;
    deliveryType: DeliveryType;
    deliveryCharge: number;
    paymentType: PaymentType;
    codAmount: number;
    hasReturnParcel: boolean;
    returnParcelNotes?: string;
    notes?: string;
    isNegotiated?: boolean;
    isUnverifiedLocation?: boolean;
  }) => any;
}

export const ShopRequestPickupSheet: React.FC<ShopRequestPickupSheetProps> = ({
  isOpen,
  onClose,
  shopName,
  shopId,
  shopPhone,
  onSubmitDelivery,
}) => {
  const { recordNegotiatedPrice, createLocation } = useLocationStore();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [destination, setDestination] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<DeliveryLocation | null>(null);

  const [deliveryType, setDeliveryType] = useState<DeliveryType>('WITHIN_CBD');
  const [deliveryCharge, setDeliveryCharge] = useState(200);
  const [standardPriceForLoc, setStandardPriceForLoc] = useState<number | null>(null);

  const [paymentType, setPaymentType] = useState<PaymentType>('COD');
  const [codAmount, setCodAmount] = useState(3500);
  const [hasReturnParcel, setHasReturnParcel] = useState(false);
  const [returnParcelNotes, setReturnParcelNotes] = useState('');
  const [notes, setNotes] = useState('');

  // Confirmation Dialog state
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const handleLocationChange = (nameStr: string, matchedLoc?: DeliveryLocation) => {
    setDestination(nameStr);
    if (matchedLoc) {
      setSelectedLocation(matchedLoc);
      setDeliveryType(matchedLoc.isCbd ? 'WITHIN_CBD' : 'OUTSIDE_CBD');
      setDeliveryCharge(matchedLoc.standardPrice);
      setStandardPriceForLoc(matchedLoc.standardPrice);
    } else {
      setSelectedLocation(null);
      setStandardPriceForLoc(null);
    }
  };

  const isNegotiatedPrice =
    standardPriceForLoc !== null && deliveryCharge !== standardPriceForLoc;

  const isUnverified = destination.trim().length > 0 && selectedLocation === null;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !destination.trim()) return;

    nativeService.hapticImpact('medium');
    setShowConfirmDialog(true);
  };

  const handleConfirmSendRequest = async () => {
    nativeService.hapticNotification('success');

    // If price was negotiated, record in store
    if (isNegotiatedPrice && standardPriceForLoc !== null) {
      recordNegotiatedPrice({
        locationId: selectedLocation?.id,
        locationName: destination,
        suggestedPrice: standardPriceForLoc,
        finalPrice: deliveryCharge,
        priceDifference: deliveryCharge - standardPriceForLoc,
        reason: 'Custom price specified during shop pickup request',
        status: 'AWAITING_APPROVAL',
        requestedBy: shopName,
      });
    }

    const createdDelivery = onSubmitDelivery({
      shopId,
      shopName,
      shopPhone,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      destination: destination.trim(),
      deliveryType,
      deliveryCharge,
      paymentType,
      codAmount: paymentType === 'COD' ? codAmount : 0,
      hasReturnParcel,
      returnParcelNotes: hasReturnParcel ? returnParcelNotes.trim() : undefined,
      notes: notes.trim() || undefined,
      isNegotiated: isNegotiatedPrice,
      isUnverifiedLocation: isUnverified,
    });

    // Execute multi-channel notifications (Push FCM, Notification Center, Supabase Realtime, Toast & Audit Log)
    if (createdDelivery) {
      await handleDeliveryRequestNotifications(createdDelivery, shopName, destination.trim());
    }

    // Reset Form & Dialog
    setShowConfirmDialog(false);
    setCustomerName('');
    setCustomerPhone('');
    setDestination('');
    setSelectedLocation(null);
    setStandardPriceForLoc(null);
    setNotes('');
    setHasReturnParcel(false);
    onClose();
  };

  return (
    <>
      <BottomSheet
        isOpen={isOpen}
        onClose={onClose}
        title="Request Delivery Pickup"
        subtitle={`Shop: ${shopName}`}
      >
        <form onSubmit={handleFormSubmit} className="space-y-3.5 text-xs">
          {/* Customer Name */}
          <AppInput
            label="Customer Full Name"
            required
            placeholder="e.g. Mercy Njeri"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            prefixIcon={<User className="w-4 h-4 text-[var(--text-muted)]" />}
            variant="outlined"
          />

          {/* Customer Phone */}
          <AppPhoneInput
            label="Customer Phone Number"
            required
            placeholder="+254 7XX XXX XXX"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            variant="outlined"
          />

          {/* Smart Location Search Input */}
          <div className="space-y-1">
            <label className="font-semibold text-[var(--text-muted)] text-[11px]">
              Destination Address / Location *
            </label>
            <LocationSearch
              value={destination}
              onChange={handleLocationChange}
              required
              placeholder="Type destination (e.g. Westlands, Kilimani, Yaya...)"
            />
          </div>

          {/* Unverified Location Notice */}
          {isUnverified && (
            <UnknownLocationCard
              typedLocation={destination}
              enteredPrice={deliveryCharge}
              canSaveToDb={true}
              onSaveLocation={(locName, price) => {
                createLocation({
                  location_name: locName,
                  price: price,
                  is_cbd: deliveryType === 'WITHIN_CBD',
                });
                alert(`Location "${locName}" saved to delivery registry!`);
              }}
            />
          )}

          {/* Price Suggestion Banner */}
          {standardPriceForLoc !== null && (
            <PriceSuggestion
              standardPrice={standardPriceForLoc}
              enteredPrice={deliveryCharge}
              locationName={selectedLocation?.name}
              onResetToStandard={() => setDeliveryCharge(standardPriceForLoc)}
            />
          )}

          {/* Zone */}
          <div className="space-y-1">
            <label className="font-semibold text-[var(--text-muted)] text-[11px]">
              Delivery Zone
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  nativeService.hapticSelection();
                  setDeliveryType('WITHIN_CBD');
                  if (!selectedLocation) setDeliveryCharge(200);
                }}
                className={`py-2 px-3 rounded-xl font-medium text-left transition-all ${
                  deliveryType === 'WITHIN_CBD'
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500/30'
                    : 'bg-[var(--bg-surface)] text-[var(--text-main)]'
                }`}
              >
                <div className="font-semibold text-xs">Within CBD</div>
                <div className="text-[10px] text-[var(--text-muted)]">Standard CBD Rate</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  nativeService.hapticSelection();
                  setDeliveryType('OUTSIDE_CBD');
                  if (!selectedLocation) setDeliveryCharge(350);
                }}
                className={`py-2 px-3 rounded-xl font-medium text-left transition-all ${
                  deliveryType === 'OUTSIDE_CBD'
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500/30'
                    : 'bg-[var(--bg-surface)] text-[var(--text-main)]'
                }`}
              >
                <div className="font-semibold text-xs">Outside CBD</div>
                <div className="text-[10px] text-[var(--text-muted)]">Standard Suburbs Rate</div>
              </button>
            </div>
          </div>

          {/* Delivery Charge Input */}
          <AppCurrencyInput
            label="Delivery Charge (KES)"
            step={10}
            value={deliveryCharge}
            onChange={(e) => setDeliveryCharge(Number(e.target.value))}
            variant="outlined"
          />

          {/* Payment Type */}
          <div className="space-y-1">
            <label className="font-semibold text-[var(--text-muted)] text-[11px]">
              Payment Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  nativeService.hapticSelection();
                  setPaymentType('COD');
                }}
                className={`py-2 px-3 rounded-xl font-semibold text-center text-xs transition-all ${
                  paymentType === 'COD'
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30'
                    : 'bg-[var(--bg-surface)] text-[var(--text-main)]'
                }`}
              >
                COD (Cash on Delivery)
              </button>
              <button
                type="button"
                onClick={() => {
                  nativeService.hapticSelection();
                  setPaymentType('PAID');
                }}
                className={`py-2 px-3 rounded-xl font-semibold text-center text-xs transition-all ${
                  paymentType === 'PAID'
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500/30'
                    : 'bg-[var(--bg-surface)] text-[var(--text-main)]'
                }`}
              >
                Already Paid
              </button>
            </div>
          </div>

          {/* COD Amount */}
          {paymentType === 'COD' && (
            <div className="p-2.5 bg-emerald-50/70 dark:bg-emerald-950/30 rounded-2xl">
              <AppCurrencyInput
                label="COD Cash to Collect from Customer (KES)"
                required
                value={codAmount}
                onChange={(e) => setCodAmount(Number(e.target.value))}
                prefixIcon={<Banknote className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
                variant="outlined"
              />
            </div>
          )}

          {/* Return Parcel Toggle */}
          <div className="p-2.5 bg-purple-50/60 dark:bg-purple-950/30 rounded-2xl space-y-2">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-semibold text-purple-900 dark:text-purple-300 flex items-center gap-1.5 text-xs">
                <RotateCcw className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                Attach Return Parcel
              </span>
              <input
                type="checkbox"
                checked={hasReturnParcel}
                onChange={(e) => {
                  nativeService.hapticSelection();
                  setHasReturnParcel(e.target.checked);
                }}
                className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500"
              />
            </label>
            {hasReturnParcel && (
              <AppInput
                placeholder="Return parcel details (e.g., shoe exchange box)"
                value={returnParcelNotes}
                onChange={(e) => setReturnParcelNotes(e.target.value)}
                variant="outlined"
              />
            )}
          </div>

          {/* Extra Notes */}
          <AppTextArea
            label="Delivery Notes (Optional)"
            rows={2}
            placeholder="e.g. Call before arrival, fragile item"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            variant="outlined"
          />

          <button
            type="submit"
            className="w-full py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-semibold text-xs shadow-md transition-all mt-2 cursor-pointer"
          >
            Send Request
          </button>
        </form>
      </BottomSheet>

      {/* Flutter Material 3 Confirmation Alert Dialog */}
      {showConfirmDialog && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[var(--bg-surface)] rounded-[28px] p-5 shadow-2xl max-w-xs sm:max-w-sm w-full space-y-4 animate-in fade-in zoom-in-95 duration-150">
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
    </>
  );
};
