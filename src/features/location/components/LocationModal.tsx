import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DeliveryLocation } from '../types/location';
import { X, Check } from 'lucide-react';
import { nativeService } from '../../../services/nativeService';

interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { location_name: string; price: number; is_cbd: boolean }) => void;
  editingLocation?: DeliveryLocation | null;
}

export const LocationModal: React.FC<LocationModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingLocation,
}) => {
  const [locationName, setLocationName] = useState('');
  const [price, setPrice] = useState<string>('');
  const [isCbd, setIsCbd] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingLocation) {
      setLocationName(editingLocation.location_name || editingLocation.name || '');
      setPrice(String(editingLocation.price ?? editingLocation.standardPrice ?? ''));
      setIsCbd(Boolean(editingLocation.is_cbd ?? editingLocation.isCbd ?? false));
    } else {
      setLocationName('');
      setPrice('');
      setIsCbd(false);
    }
    setError(null);
  }, [editingLocation, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!locationName.trim()) {
      setError('Location name is required');
      return;
    }

    const numericPrice = Number(price);
    if (isNaN(numericPrice) || numericPrice < 0) {
      setError('Enter a valid delivery price in KES');
      return;
    }

    nativeService.hapticNotification('success');
    onSave({
      location_name: locationName.trim(),
      price: numericPrice,
      is_cbd: isCbd,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-md bg-[var(--bg-card)] border border-[var(--border-main)] rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl space-y-4"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-main)]">
            <h3 className="text-base font-extrabold text-[var(--text-main)]">
              {editingLocation ? 'Edit Location' : 'Add Location'}
            </h3>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-[var(--bg-surface)] text-[var(--text-muted)] transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-bold">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Location Name */}
            <div>
              <label className="block text-xs font-bold text-[var(--text-muted)] uppercase mb-1">
                Location Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Westlands - Sarit Centre"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] text-sm font-semibold text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none focus:border-lime-400"
              />
            </div>

            {/* Delivery Price (KES) */}
            <div>
              <label className="block text-xs font-bold text-[var(--text-muted)] uppercase mb-1">
                Delivery Price (KES)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-xs font-bold text-[var(--text-muted)]">
                  KES
                </span>
                <input
                  type="number"
                  required
                  min="0"
                  step="10"
                  placeholder="250"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full pl-12 pr-3.5 py-2.5 rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] text-sm font-bold text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none focus:border-lime-400 font-mono"
                />
              </div>
            </div>

            {/* CBD Checkbox (default unchecked) */}
            <label className="flex items-center gap-3 p-3 rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isCbd}
                onChange={(e) => setIsCbd(e.target.checked)}
                className="w-4 h-4 rounded text-lime-500 focus:ring-lime-400 accent-lime-500 cursor-pointer"
              />
              <div>
                <span className="text-xs font-bold text-[var(--text-main)] block">
                  CBD Location
                </span>
                <span className="text-[10px] text-[var(--text-muted)] block">
                  Mark if location is within Nairobi Central Business District
                </span>
              </div>
            </label>

            {/* Buttons: Save & Cancel */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-main)]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-[var(--border-main)] text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-surface)] transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-black text-xs transition cursor-pointer flex items-center gap-1.5 shadow-md"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                Save
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
