import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Trash2,
  RotateCcw,
  Search,
  Filter,
  AlertTriangle,
  CheckSquare,
  Square,
  Clock,
  Package,
  Store,
  Bike,
  MapPin,
  MessageSquare,
  Bell,
  PhoneCall,
  ShieldAlert,
  X,
  Sparkles,
} from 'lucide-react';
import { BottomSheet } from '../mobile/BottomSheet';
import {
  useTrashArchiveStore,
  TrashArchiveItem,
  DeletableItemType,
} from '../../stores/trashArchiveStore';
import { useAuthStore } from '../../stores/authStore';
import { useLogisticsStore } from '../../store/useLogisticsStore';
import { useLocationStore } from '../../features/location/stores/locationStore';
import { useChatStore } from '../../features/communication/stores/chatStore';
import { useNotificationStore } from '../../features/communication/stores/notificationStore';
import { useCallHistoryStore } from '../../features/calling/stores/callHistoryStore';
import { AppSearchInput } from '../inputs';

interface TrashManagementSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TrashManagementSheet: React.FC<TrashManagementSheetProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    trashItems,
    restoreItem,
    permanentlyDeleteItem,
    bulkRestore,
    bulkPermanentlyDelete,
    emptyTrash,
    activeFilterType,
  } = useTrashArchiveStore();

  const { currentUser } = useAuthStore();
  const [selectedType, setSelectedType] = useState<DeletableItemType | 'ALL'>(
    activeFilterType || 'ALL'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmEmptyModal, setConfirmEmptyModal] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Store connections for full restoration
  const { deliveries, shops, riders } = useLogisticsStore();
  const locationStore = useLocationStore();
  const chatStore = useChatStore();
  const notificationStore = useNotificationStore();
  const callStore = useCallHistoryStore();

  // Filter items
  const filteredItems = trashItems.filter((item) => {
    if (selectedType !== 'ALL' && item.itemType !== selectedType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = item.title?.toLowerCase().includes(q);
      const matchSub = item.subtitle?.toLowerCase().includes(q);
      const matchRef = item.publicReference?.toLowerCase().includes(q);
      return matchTitle || matchSub || matchRef;
    }
    return true;
  });

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredItems.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredItems.map((i) => i.id));
    }
  };

  // Helper to calculate remaining days out of 30
  const getDaysInfo = (deletedAt?: string) => {
    if (!deletedAt) return { deletedDaysAgo: 0, remainingDays: 30 };
    const deletedTime = new Date(deletedAt).getTime();
    const now = Date.now();
    const diffMs = now - deletedTime;
    const deletedDaysAgo = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const remainingDays = Math.max(0, 30 - deletedDaysAgo);
    return { deletedDaysAgo, remainingDays };
  };

  const getItemIcon = (type: DeletableItemType) => {
    switch (type) {
      case 'delivery':
        return <Package className="w-4 h-4 text-amber-500" />;
      case 'shop':
        return <Store className="w-4 h-4 text-emerald-500" />;
      case 'rider':
        return <Bike className="w-4 h-4 text-blue-500" />;
      case 'location':
        return <MapPin className="w-4 h-4 text-rose-500" />;
      case 'conversation':
        return <MessageSquare className="w-4 h-4 text-indigo-500" />;
      case 'notification':
        return <Bell className="w-4 h-4 text-purple-500" />;
      case 'call':
        return <PhoneCall className="w-4 h-4 text-teal-500" />;
      default:
        return <Trash2 className="w-4 h-4 text-slate-400" />;
    }
  };

  const handleRestoreSingle = (item: TrashArchiveItem) => {
    restoreItem({
      trashArchiveId: item.id,
      userId: currentUser?.id,
      actorName: currentUser?.fullName,
      onExecuteRestoreStoreAction: (restoredData) => {
        // Re-inject into appropriate store if missing
        if (item.itemType === 'location') {
          locationStore.loadLocations();
        }
      },
    });
  };

  const handlePermanentDeleteSingle = (item: TrashArchiveItem) => {
    permanentlyDeleteItem({
      trashArchiveId: item.id,
      userId: currentUser?.id,
      actorName: currentUser?.fullName,
    });
    setConfirmDeleteId(null);
  };

  const handleBulkRestore = () => {
    bulkRestore(selectedIds, currentUser?.id);
    setSelectedIds([]);
  };

  const handleBulkDelete = () => {
    bulkPermanentlyDelete(selectedIds, currentUser?.id);
    setSelectedIds([]);
  };

  const handleEmptyTrashConfirm = () => {
    emptyTrash(currentUser?.role, currentUser?.id);
    setConfirmEmptyModal(false);
    setSelectedIds([]);
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Trash (30-Day Retention)">
      <div className="space-y-4 pb-6 text-xs">
        {/* Retention info notice */}
        <div className="p-3 bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/80 rounded-2xl flex items-start gap-2.5 text-amber-900 dark:text-amber-200">
          <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-[11px] leading-relaxed">
            <p className="font-bold">Automatic 30-Day Expiration</p>
            <p className="text-amber-700/90 dark:text-amber-300/80">
              Items moved to Trash are kept for 30 days before being permanently
              purged along with associated storage attachments.
            </p>
          </div>
        </div>

        {/* Search & Actions Bar */}
        <div className="space-y-2.5">
          <AppSearchInput
            placeholder="Search trash by title, reference..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onClear={() => setSearchQuery('')}
            variant="outlined"
          />

          {/* Filter Type Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {(
              [
                'ALL',
                'delivery',
                'location',
                'conversation',
                'notification',
                'rider',
                'shop',
                'call',
              ] as const
            ).map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-3 py-1.5 rounded-xl font-bold transition capitalize text-[11px] whitespace-nowrap ${
                  selectedType === type
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {type === 'ALL' ? 'All Deleted' : `${type}s`}
              </button>
            ))}
          </div>
        </div>

        {/* Bulk Action Controls */}
        {filteredItems.length > 0 && (
          <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-800/80 p-2.5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80">
            <button
              onClick={toggleSelectAll}
              className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-300 text-[11px]"
            >
              {selectedIds.length === filteredItems.length ? (
                <CheckSquare className="w-4 h-4 text-amber-500" />
              ) : (
                <Square className="w-4 h-4 text-slate-400" />
              )}
              <span>
                {selectedIds.length > 0
                  ? `${selectedIds.length} Selected`
                  : 'Select All'}
              </span>
            </button>

            <div className="flex items-center gap-2">
              {selectedIds.length > 0 ? (
                <>
                  <button
                    onClick={handleBulkRestore}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-500 text-white font-bold text-[11px] hover:bg-emerald-600 transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restore ({selectedIds.length})
                  </button>
                  <button
                    onClick={handleBulkDelete}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-500 text-white font-bold text-[11px] hover:bg-rose-600 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Forever
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setConfirmEmptyModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 font-extrabold text-[11px] hover:bg-rose-200 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Empty Trash
                </button>
              )}
            </div>
          </div>
        )}

        {/* Deleted List */}
        {filteredItems.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6 stroke-1" />
            </div>
            <p className="font-extrabold text-slate-800 dark:text-slate-200 text-sm">
              Trash is Empty
            </p>
            <p className="text-slate-500 text-[11px]">
              No deleted items found for this category or filter.
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
            {filteredItems.map((item) => {
              const isSelected = selectedIds.includes(item.id);
              const { deletedDaysAgo, remainingDays } = getDaysInfo(
                item.deletedAt
              );

              return (
                <div
                  key={item.id}
                  className={`p-3 rounded-2xl border transition flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-amber-50/60 border-amber-300 dark:bg-amber-950/20 dark:border-amber-800'
                      : 'bg-[var(--bg-surface)] border-[var(--border-main)] hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      onClick={() => toggleSelect(item.id)}
                      className="p-1 text-slate-400 hover:text-slate-600 shrink-0"
                    >
                      {isSelected ? (
                        <CheckSquare className="w-4 h-4 text-amber-500" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-300 dark:text-slate-600" />
                      )}
                    </button>

                    <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0">
                      {getItemIcon(item.itemType)}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {item.publicReference && (
                          <span className="font-mono text-[10px] font-black px-1.5 py-0.5 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                            {item.publicReference}
                          </span>
                        )}
                        <span className="font-bold text-slate-900 dark:text-slate-100 truncate text-xs">
                          {item.title}
                        </span>
                      </div>

                      {item.subtitle && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {item.subtitle}
                        </p>
                      )}

                      <div className="flex items-center gap-1.5 mt-1 text-[10px] font-semibold text-rose-600 dark:text-rose-400">
                        <Clock className="w-3 h-3" />
                        <span>
                          Deleted {deletedDaysAgo}d ago · {remainingDays}d
                          remaining
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleRestoreSingle(item)}
                      title="Restore item"
                      className="p-2 rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 hover:bg-emerald-100 transition font-bold"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => setConfirmDeleteId(item.id)}
                      title="Delete permanently"
                      className="p-2 rounded-xl bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 hover:bg-rose-100 transition font-bold"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Permanent Delete Confirmation Modal */}
        {confirmDeleteId && (
          <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-2xl space-y-3">
            <div className="flex items-center gap-2 text-rose-800 dark:text-rose-200 font-extrabold text-xs">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              <span>Confirm Permanent Deletion?</span>
            </div>
            <p className="text-[11px] text-rose-700 dark:text-rose-300">
              This action cannot be undone. The record and associated storage files
              will be permanently removed immediately.
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300 text-[11px]"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const target = trashItems.find((i) => i.id === confirmDeleteId);
                  if (target) handlePermanentDeleteSingle(target);
                }}
                className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-extrabold text-[11px]"
              >
                Delete Forever Now
              </button>
            </div>
          </div>
        )}

        {/* Empty Trash Confirmation Modal */}
        {confirmEmptyModal && (
          <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-2xl space-y-3">
            <div className="flex items-center gap-2 text-rose-800 dark:text-rose-200 font-extrabold text-xs">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              <span>Empty entire Trash bin?</span>
            </div>
            <p className="text-[11px] text-rose-700 dark:text-rose-300">
              Are you sure you want to permanently delete all items in Trash?
              This cannot be reversed.
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => setConfirmEmptyModal(false)}
                className="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300 text-[11px]"
              >
                Cancel
              </button>
              <button
                onClick={handleEmptyTrashConfirm}
                className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-extrabold text-[11px]"
              >
                Empty Trash Now
              </button>
            </div>
          </div>
        )}
      </div>
    </BottomSheet>
  );
};
