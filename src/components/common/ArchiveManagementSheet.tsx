import React, { useState } from 'react';
import {
  Archive,
  RotateCcw,
  Trash2,
  CheckSquare,
  Square,
  Package,
  Store,
  Bike,
  MapPin,
  MessageSquare,
  Bell,
  PhoneCall,
  Clock,
} from 'lucide-react';
import { BottomSheet } from '../mobile/BottomSheet';
import {
  useTrashArchiveStore,
  TrashArchiveItem,
  DeletableItemType,
} from '../../stores/trashArchiveStore';
import { useAuthStore } from '../../stores/authStore';
import { AppSearchInput } from '../inputs';

interface ArchiveManagementSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ArchiveManagementSheet: React.FC<
  ArchiveManagementSheetProps
> = ({ isOpen, onClose }) => {
  const {
    archivedItems,
    restoreItem,
    softDeleteItem,
    bulkRestore,
    activeFilterType,
  } = useTrashArchiveStore();

  const { currentUser } = useAuthStore();
  const [selectedType, setSelectedType] = useState<DeletableItemType | 'ALL'>(
    activeFilterType || 'ALL'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const filteredItems = archivedItems.filter((item) => {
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
        return <Archive className="w-4 h-4 text-indigo-400" />;
    }
  };

  const handleRestoreSingle = (item: TrashArchiveItem) => {
    restoreItem({
      trashArchiveId: item.id,
      userId: currentUser?.id,
      actorName: currentUser?.fullName,
    });
  };

  const handleMoveToTrashSingle = (item: TrashArchiveItem) => {
    softDeleteItem({
      itemId: item.itemId,
      itemType: item.itemType,
      title: item.title,
      subtitle: item.subtitle,
      publicReference: item.publicReference,
      itemData: item.itemData,
      userId: currentUser?.id,
      actorName: currentUser?.fullName,
    });
  };

  const handleBulkRestore = () => {
    bulkRestore(selectedIds, currentUser?.id);
    setSelectedIds([]);
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Archive Center">
      <div className="space-y-4 pb-6 text-xs">
        {/* Banner */}
        <div className="p-3 bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-800/80 rounded-2xl flex items-start gap-2.5 text-indigo-900 dark:text-indigo-200">
          <Archive className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
          <div className="text-[11px] leading-relaxed">
            <p className="font-bold">Permanent Archival Storage</p>
            <p className="text-indigo-700/90 dark:text-indigo-300/80">
              Archived items remain accessible, searchable, and recoverable at
              any time. They never expire automatically.
            </p>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="space-y-2.5">
          <AppSearchInput
            placeholder="Search archive by title, reference..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onClear={() => setSearchQuery('')}
            variant="outlined"
          />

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
                {type === 'ALL' ? 'All Archived' : `${type}s`}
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
                <CheckSquare className="w-4 h-4 text-indigo-500" />
              ) : (
                <Square className="w-4 h-4 text-slate-400" />
              )}
              <span>
                {selectedIds.length > 0
                  ? `${selectedIds.length} Selected`
                  : 'Select All'}
              </span>
            </button>

            {selectedIds.length > 0 && (
              <button
                onClick={handleBulkRestore}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500 text-white font-bold text-[11px] hover:bg-emerald-600 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restore Selected ({selectedIds.length})
              </button>
            )}
          </div>
        )}

        {/* List */}
        {filteredItems.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
              <Archive className="w-6 h-6 stroke-1" />
            </div>
            <p className="font-extrabold text-slate-800 dark:text-slate-200 text-sm">
              Archive is Empty
            </p>
            <p className="text-slate-500 text-[11px]">
              No archived records match your selected filter.
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
            {filteredItems.map((item) => {
              const isSelected = selectedIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className={`p-3 rounded-2xl border transition flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-indigo-50/60 border-indigo-300 dark:bg-indigo-950/20 dark:border-indigo-800'
                      : 'bg-[var(--bg-surface)] border-[var(--border-main)] hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      onClick={() => toggleSelect(item.id)}
                      className="p-1 text-slate-400 hover:text-slate-600 shrink-0"
                    >
                      {isSelected ? (
                        <CheckSquare className="w-4 h-4 text-indigo-500" />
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
                          <span className="font-mono text-[10px] font-black px-1.5 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300">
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

                      {item.archivedAt && (
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          Archived on{' '}
                          {new Date(item.archivedAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleRestoreSingle(item)}
                      title="Restore from archive"
                      className="p-2 rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 hover:bg-emerald-100 transition font-bold"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleMoveToTrashSingle(item)}
                      title="Move to trash"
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
      </div>
    </BottomSheet>
  );
};
