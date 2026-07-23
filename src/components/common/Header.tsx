import React, { useMemo, useState } from 'react';
import { useLogisticsStore } from '../../store/useLogisticsStore';
import { useLocationStore } from '../../features/location/stores/locationStore';
import { LocationManagementModal } from '../../features/location/components/LocationManagementModal';
import { LocationDirectorySheet } from '../../features/location/components/LocationDirectorySheet';
import { CustomSelect, CustomSelectOption } from './CustomSelect';
import { useTrashArchiveStore } from '../../stores/trashArchiveStore';
import { Role } from '../../types';
import {
  Truck,
  Store,
  ShieldCheck,
  Bike,
  RotateCcw,
  Banknote,
  Boxes,
  MapPin,
  Trash2,
  Archive,
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    currentRole,
    setRole,
    activeShopId,
    setActiveShopId,
    activeRiderId,
    setActiveRiderId,
    shops,
    riders,
    deliveries,
    codReconciliations,
    resetToInitialData,
  } = useLogisticsStore();

  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isLocationDirectoryOpen, setIsLocationDirectoryOpen] = useState(false);

  const { negotiations } = useLocationStore();
  const { trashItems, archivedItems, openTrashSheet, openArchiveSheet } =
    useTrashArchiveStore();
  const pendingLocationRequests = negotiations.filter(
    (n) => n.status === 'AWAITING_APPROVAL'
  ).length;

  const pendingCodCount = codReconciliations.filter(
    (c) => c.status === 'PENDING'
  ).length;

  const newRequestsCount = deliveries.filter(
    (d) => d.status === 'NEW_REQUEST'
  ).length;

  const shopOptions: CustomSelectOption<string>[] = useMemo(
    () =>
      shops.map((s) => ({
        value: s.id,
        label: s.name,
        description: s.phone,
        icon: Store,
      })),
    [shops]
  );

  const riderOptions: CustomSelectOption<string>[] = useMemo(
    () =>
      riders.map((r) => ({
        value: r.id,
        label: `${r.name}`,
        description: r.phone,
        badge: {
          text: r.status,
          variant: r.status === 'ACTIVE' ? 'success' : 'rose',
        },
        icon: Bike,
      })),
    [riders]
  );

  const roles: { id: Role; label: string; icon: React.ReactNode; desc: string }[] = [
    {
      id: 'SHOP',
      label: 'Shop Portal',
      icon: <Store className="w-4 h-4" />,
      desc: 'Create & track delivery requests',
    },
    {
      id: 'DISPATCHER',
      label: 'Dispatcher Hub',
      icon: <ShieldCheck className="w-4 h-4" />,
      desc: 'Central operational brain',
    },
    {
      id: 'RIDER',
      label: 'Rider Terminal',
      icon: <Bike className="w-4 h-4" />,
      desc: 'Deliveries, COD & wallet',
    },
  ];

  return (
    <>
      <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40 shadow-md">
        {/* Top Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-col md:flex-row items-center justify-between gap-3">
            {/* Brand Logo & Name */}
            <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-lime-400 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-lime-400/20">
                  <Truck className="w-6 h-6 stroke-[2.5]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-lg tracking-tight text-white">
                      Homage<span className="text-lime-400">Logistics</span>
                    </span>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-lime-400 border border-slate-700">
                      MVP
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-medium">
                    Quick. Convenient. Reliable.
                  </p>
                </div>
              </div>

              {/* Reset Data Button */}
              <button
                onClick={() => {
                  if (
                    confirm(
                      'Reset all state data back to initial default seed values?'
                    )
                  ) {
                    resetToInitialData();
                  }
                }}
                className="md:hidden flex items-center gap-1.5 text-xs text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-800 border border-slate-700"
                title="Reset Demo Data"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            {/* Center: Role Switcher */}
            <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 w-full md:w-auto justify-center">
              {roles.map((r) => {
                const isActive = currentRole === r.id;
                return (
                  <button
                    key={r.id}
                    onClick={() => setRole(r.id)}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 ${
                      isActive
                        ? 'bg-lime-400 text-slate-950 shadow-sm font-bold'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                    }`}
                  >
                    {r.icon}
                    <span>{r.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Right: Quick Context Controls & Reset Data */}
            <div className="flex items-center gap-3 w-full md:w-auto justify-end text-xs">
              {currentRole === 'SHOP' && (
                <div className="flex items-center gap-2">
                  <div className="w-48">
                    <CustomSelect<string>
                      options={shopOptions}
                      value={activeShopId}
                      onChange={(val) => setActiveShopId(val)}
                      isSearchable={false}
                      placeholder="Select Shop..."
                    />
                  </div>
                  <button
                    onClick={() => setIsLocationDirectoryOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold border border-amber-500/30 transition shadow-xs cursor-pointer"
                    title="Location & Price Directory"
                  >
                    <MapPin className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Prices</span>
                  </button>
                </div>
              )}

              {currentRole === 'RIDER' && (
                <div className="w-52">
                  <CustomSelect<string>
                    options={riderOptions}
                    value={activeRiderId}
                    onChange={(val) => setActiveRiderId(val)}
                    isSearchable={false}
                    placeholder="Select Rider..."
                  />
                </div>
              )}

              {currentRole === 'DISPATCHER' && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsLocationModalOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-lime-400 hover:bg-lime-300 text-slate-950 font-black transition shadow-xs cursor-pointer"
                    title="Manage Locations & Pricing"
                  >
                    <MapPin className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Locations</span>
                  </button>

                  {pendingLocationRequests > 0 && (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold">
                      <MapPin className="w-3.5 h-3.5 text-amber-400" />
                      <span>{pendingLocationRequests} Requests</span>
                    </div>
                  )}
                  {newRequestsCount > 0 && (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-500/10 text-blue-400 border border-blue-500/20 font-medium">
                      <Boxes className="w-3.5 h-3.5" />
                      <span>{newRequestsCount} New</span>
                    </div>
                  )}
                  {pendingCodCount > 0 && (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                      <Banknote className="w-3.5 h-3.5" />
                      <span>{pendingCodCount} COD</span>
                    </div>
                  )}
                </div>
              )}

              <button
                onClick={() => openArchiveSheet('ALL')}
                className="hidden md:flex items-center gap-1.5 text-xs text-indigo-300 hover:text-indigo-100 px-2.5 py-1.5 rounded-lg bg-indigo-950/60 border border-indigo-800 transition"
                title="Archive Center"
              >
                <Archive className="w-3.5 h-3.5 text-indigo-400" />
                <span>Archive</span>
                {archivedItems.length > 0 && (
                  <span className="px-1.5 py-0.2 bg-indigo-600 text-white rounded-full text-[10px] font-bold">
                    {archivedItems.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => openTrashSheet('ALL')}
                className="hidden md:flex items-center gap-1.5 text-xs text-amber-300 hover:text-amber-100 px-2.5 py-1.5 rounded-lg bg-amber-950/60 border border-amber-800 transition"
                title="Trash Bin (30-Day Retention)"
              >
                <Trash2 className="w-3.5 h-3.5 text-amber-400" />
                <span>Trash</span>
                {trashItems.length > 0 && (
                  <span className="px-1.5 py-0.2 bg-amber-500 text-slate-950 rounded-full text-[10px] font-extrabold">
                    {trashItems.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => {
                  if (
                    confirm(
                      'Reset all state data back to initial default seed values?'
                    )
                  ) {
                    resetToInitialData();
                  }
                }}
                className="hidden md:flex items-center gap-1.5 text-xs text-slate-400 hover:text-white px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 transition"
                title="Reset Demo Data"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Data</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <LocationManagementModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
      />
      <LocationDirectorySheet
        isOpen={isLocationDirectoryOpen}
        onClose={() => setIsLocationDirectoryOpen(false)}
      />
    </>
  );
};
