import React from 'react';
import { LocationManagementView } from './LocationManagementView';
import { X, MapPin } from 'lucide-react';

interface LocationManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LocationManagementModal: React.FC<LocationManagementModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-xl rounded-t-3xl sm:rounded-3xl bg-[var(--bg-app)] border border-[var(--border-main)] shadow-2xl p-4 flex flex-col max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border-main)] mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-lime-400 text-slate-950 flex items-center justify-center font-black">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[var(--text-main)]">
                Locations & Pricing Manager
              </h3>
              <p className="text-[10px] text-[var(--text-muted)] font-medium">
                Dispatcher Management Terminal
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <LocationManagementView />
      </div>
    </div>
  );
};
