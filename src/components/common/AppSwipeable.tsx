import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useTransform, animate, AnimatePresence } from 'motion/react';
import { Trash2, Archive } from 'lucide-react';
import { nativeService } from '../../services/nativeService';

export interface AppSwipeableProps {
  children: React.ReactNode;
  leftAction?: React.ReactNode;  // Revealed when swiping Right -> Archive
  rightAction?: React.ReactNode; // Revealed when swiping Left -> Delete
  disabled?: boolean;
  allowSwipe?: boolean; // Defaults to true
  onDelete?: () => void;
  onArchive?: () => void;
  deleteLabel?: string;
  archiveLabel?: string;
  className?: string;
  itemKey?: string;
}

export const AppSwipeable: React.FC<AppSwipeableProps> = ({
  children,
  leftAction,
  rightAction,
  disabled = false,
  allowSwipe = true,
  onDelete,
  onArchive,
  deleteLabel = 'Delete',
  archiveLabel = 'Archive',
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [hasCrossedThreshold, setHasCrossedThreshold] = useState<'left' | 'right' | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);

  // Background color interpolation based on drag direction
  const background = useTransform(
    x,
    [-120, -30, 0, 30, 120],
    [
      'rgba(244, 63, 94, 0.95)', // Rose-500 (Delete - Left Swipe)
      'rgba(244, 63, 94, 0.25)',
      'rgba(0, 0, 0, 0)',
      'rgba(99, 102, 241, 0.25)',
      'rgba(99, 102, 241, 0.95)', // Indigo-500 (Archive - Right Swipe)
    ]
  );

  const deleteOpacity = useTransform(x, [-120, -25, 0], [1, 0.6, 0]);
  const archiveOpacity = useTransform(x, [0, 25, 120], [0, 0.6, 1]);
  const deleteScale = useTransform(x, [-120, -35], [1.1, 0.85]);
  const archiveScale = useTransform(x, [35, 120], [0.85, 1.1]);

  const isSwipeDisabled = disabled || !allowSwipe;

  const handleDrag = (_: any, info: { offset: { x: number } }) => {
    if (isSwipeDisabled) return;
    const width = containerRef.current?.offsetWidth || 300;
    const threshold = width * 0.25;
    const offset = info.offset.x;

    if (offset < -threshold && hasCrossedThreshold !== 'left') {
      nativeService.hapticImpact('light');
      setHasCrossedThreshold('left');
    } else if (offset > threshold && hasCrossedThreshold !== 'right') {
      nativeService.hapticImpact('light');
      setHasCrossedThreshold('right');
    } else if (Math.abs(offset) < threshold && hasCrossedThreshold !== null) {
      setHasCrossedThreshold(null);
    }
  };

  const handleDragEnd = (_: any, info: { offset: { x: number }; velocity: { x: number } }) => {
    if (isSwipeDisabled) return;

    const width = containerRef.current?.offsetWidth || 300;
    const threshold = width * 0.25; // 25% swipe threshold requirement
    const offset = info.offset.x;
    const velocity = info.velocity.x;

    if (offset < -threshold || velocity < -350) {
      // Swiped Left -> Delete
      if (onDelete) {
        nativeService.hapticImpact('heavy');
        setIsRemoving(true);
        animate(x, -width, { duration: 0.2, ease: 'easeOut' });
        setTimeout(() => {
          onDelete();
          x.set(0);
          setIsRemoving(false);
        }, 220);
      } else {
        animate(x, 0, { type: 'spring', stiffness: 400, damping: 28 });
      }
    } else if (offset > threshold || velocity > 350) {
      // Swiped Right -> Archive
      if (onArchive) {
        nativeService.hapticImpact('medium');
        setIsRemoving(true);
        animate(x, width, { duration: 0.2, ease: 'easeOut' });
        setTimeout(() => {
          onArchive();
          x.set(0);
          setIsRemoving(false);
        }, 220);
      } else {
        animate(x, 0, { type: 'spring', stiffness: 400, damping: 28 });
      }
    } else {
      // Cancel gesture
      animate(x, 0, { type: 'spring', stiffness: 400, damping: 28 });
    }

    setHasCrossedThreshold(null);
  };

  if (isSwipeDisabled) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 1, scale: 1, height: 'auto' }}
      animate={isRemoving ? { opacity: 0, height: 0, scale: 0.95 } : { opacity: 1, height: 'auto', scale: 1 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      ref={containerRef}
      className={`relative overflow-hidden rounded-2xl group ${className}`}
    >
      {/* Background action reveal layer */}
      <motion.div
        style={{ background }}
        className="absolute inset-0 flex items-center justify-between px-5 pointer-events-auto rounded-2xl font-bold text-white text-xs select-none z-0"
      >
        {/* Left Action revealed when swiping Right -> Archive */}
        <div className="flex items-center">
          {leftAction ? (
            <motion.div style={{ opacity: archiveOpacity, scale: archiveScale }}>
              {leftAction}
            </motion.div>
          ) : (
            <motion.button
              style={{ opacity: archiveOpacity, scale: archiveScale }}
              type="button"
              onClick={() => {
                if (onArchive) {
                  nativeService.hapticImpact('medium');
                  onArchive();
                }
              }}
              className="flex items-center gap-2 text-white font-extrabold uppercase tracking-wider text-[11px]"
            >
              <Archive className="w-5 h-5 stroke-[2.5]" />
              <span>{archiveLabel}</span>
            </motion.button>
          )}
        </div>

        {/* Right Action revealed when swiping Left -> Delete */}
        <div className="flex items-center ml-auto">
          {rightAction ? (
            <motion.div style={{ opacity: deleteOpacity, scale: deleteScale }}>
              {rightAction}
            </motion.div>
          ) : (
            <motion.button
              style={{ opacity: deleteOpacity, scale: deleteScale }}
              type="button"
              onClick={() => {
                if (onDelete) {
                  nativeService.hapticImpact('heavy');
                  onDelete();
                }
              }}
              className="flex items-center gap-2 text-white font-extrabold uppercase tracking-wider text-[11px]"
            >
              <span>{deleteLabel}</span>
              <Trash2 className="w-5 h-5 stroke-[2.5]" />
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* Foreground Draggable Content */}
      <motion.div
        style={{ x }}
        drag="x"
        dragConstraints={{ left: onDelete ? -250 : 0, right: onArchive ? 250 : 0 }}
        dragElastic={0.18}
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        className="relative bg-[var(--bg-surface)] rounded-2xl z-10 touch-pan-y"
      >
        {children}
      </motion.div>
    </motion.div>
  );
};
