import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, Archive, RotateCcw, X, CheckCircle2 } from 'lucide-react';
import { useTrashArchiveStore, UndoAction } from '../../stores/trashArchiveStore';
import { nativeService } from '../../services/nativeService';

interface UndoItemProps {
  action: UndoAction;
  onUndo: (action: UndoAction) => void;
  onDismiss: (undoId: string) => void;
}

const UndoItem: React.FC<UndoItemProps> = ({ action, onUndo, onDismiss }) => {
  const [progress, setProgress] = useState(100);
  const DURATION_MS = 10000; // 10 seconds

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / DURATION_MS) * 100);
      setProgress(remaining);

      if (elapsed >= DURATION_MS) {
        clearInterval(interval);
        onDismiss(action.id);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [action.id, onDismiss]);

  const isDelete = action.actionType === 'DELETE';

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      className="relative overflow-hidden bg-slate-900 text-slate-100 dark:bg-slate-950 border border-slate-700/80 rounded-2xl shadow-2xl p-3.5 max-w-md w-full flex items-center justify-between gap-3 text-xs"
    >
      {/* Progress countdown bar at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800 overflow-hidden">
        <div
          className={`h-full transition-all duration-100 ease-linear ${
            isDelete ? 'bg-rose-500' : 'bg-indigo-500'
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
            isDelete
              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
              : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
          }`}
        >
          {isDelete ? <Trash2 className="w-4 h-4" /> : <Archive className="w-4 h-4" />}
        </div>

        <div className="min-w-0">
          <p className="font-bold text-slate-100 truncate">
            {action.publicReference ? `${action.publicReference} ` : ''}
            {isDelete ? 'moved to Trash' : 'Archived'}
          </p>
          <p className="text-[10px] text-slate-400 truncate">{action.title}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={() => {
            nativeService.hapticImpact('medium');
            onUndo(action);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-black hover:bg-amber-300 active:scale-95 transition text-[11px] uppercase tracking-wider"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Undo
        </button>

        <button
          onClick={() => onDismiss(action.id)}
          className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition"
          aria-label="Dismiss"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
};

export const UndoSnackbarContainer: React.FC = () => {
  const { undoQueue, executeUndo, popUndoAction } = useTrashArchiveStore();

  if (undoQueue.length === 0) return null;

  return (
    <div className="fixed bottom-16 sm:bottom-6 left-0 right-0 z-50 pointer-events-none px-4 flex flex-col items-center gap-2">
      <AnimatePresence mode="sync">
        {undoQueue.slice(0, 3).map((action) => (
          <div key={action.id} className="pointer-events-auto w-full max-w-md">
            <UndoItem
              action={action}
              onUndo={() => executeUndo(action.id)}
              onDismiss={(id) => popUndoAction(id)}
            />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
};
