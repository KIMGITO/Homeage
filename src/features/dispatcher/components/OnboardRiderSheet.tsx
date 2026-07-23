import React, { useState } from 'react';
import { BottomSheet } from '../../../components/mobile/BottomSheet';
import { RiderPaymentModel } from '../../riders/types/rider';
import { nativeService } from '../../../services/nativeService';
import { AppInput, AppPhoneInput } from '../../../components/inputs';

interface OnboardRiderSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onAddRider: (data: {
    name: string;
    phone: string;
    vehicle: string;
    plateNumber: string;
    status: 'ACTIVE';
    paymentModel: RiderPaymentModel;
    commissionRate?: number;
    baseSalary?: number;
  }) => void;
}

export const OnboardRiderSheet: React.FC<OnboardRiderSheetProps> = ({
  isOpen,
  onClose,
  onAddRider,
}) => {
  const [newRiderName, setNewRiderName] = useState('');
  const [newRiderPhone, setNewRiderPhone] = useState('');
  const [newRiderVehicle, setNewRiderVehicle] = useState('Motorbike TVS 125');
  const [newRiderPlate, setNewRiderPlate] = useState('');
  const [newRiderModel, setNewRiderModel] = useState<RiderPaymentModel>('COMMISSION');
  const [newRiderRate, setNewRiderRate] = useState(20);
  const [newRiderSalary, setNewRiderSalary] = useState(1200);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRiderName || !newRiderPhone || !newRiderPlate) return;

    nativeService.hapticNotification('success');

    onAddRider({
      name: newRiderName,
      phone: newRiderPhone,
      vehicle: newRiderVehicle,
      plateNumber: newRiderPlate,
      status: 'ACTIVE',
      paymentModel: newRiderModel,
      commissionRate: newRiderModel === 'COMMISSION' ? newRiderRate : 0,
      baseSalary: newRiderModel === 'SALARY' ? newRiderSalary : undefined,
    });

    setNewRiderName('');
    setNewRiderPhone('');
    setNewRiderPlate('');
    onClose();
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Onboard New Courier Rider"
      subtitle="Register rider details & payment terms"
    >
      <form onSubmit={handleSubmit} className="space-y-3 text-xs">
        <AppInput
          label="Full Name"
          required
          placeholder="e.g. David Mutiso"
          value={newRiderName}
          onChange={(e) => setNewRiderName(e.target.value)}
          variant="outlined"
        />

        <AppPhoneInput
          label="Phone Number"
          required
          placeholder="+254 7XX XXX XXX"
          value={newRiderPhone}
          onChange={(e) => setNewRiderPhone(e.target.value)}
          variant="outlined"
        />

        <div className="grid grid-cols-2 gap-2">
          <AppInput
            label="Vehicle"
            value={newRiderVehicle}
            onChange={(e) => setNewRiderVehicle(e.target.value)}
            variant="outlined"
          />

          <AppInput
            label="Plate Number"
            required
            placeholder="KMCG 123A"
            value={newRiderPlate}
            onChange={(e) => setNewRiderPlate(e.target.value)}
            variant="outlined"
          />
        </div>

        <div className="space-y-1">
          <label className="font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px]">
            Payment Model
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                nativeService.hapticSelection();
                setNewRiderModel('COMMISSION');
              }}
              className={`py-2 px-3 rounded-xl border font-bold text-center ${
                newRiderModel === 'COMMISSION'
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-900 dark:text-indigo-200'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              Commission %
            </button>
            <button
              type="button"
              onClick={() => {
                nativeService.hapticSelection();
                setNewRiderModel('SALARY');
              }}
              className={`py-2 px-3 rounded-xl border font-bold text-center ${
                newRiderModel === 'SALARY'
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-900 dark:text-indigo-200'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              Fixed Salary
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-2xl bg-slate-900 dark:bg-amber-400 text-lime-400 dark:text-slate-950 font-black text-xs shadow-md mt-2"
        >
          Onboard Rider
        </button>
      </form>
    </BottomSheet>
  );
};
