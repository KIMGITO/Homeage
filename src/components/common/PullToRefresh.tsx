import React, { useState, useRef, TouchEvent } from 'react';
import { RefreshCw, CheckCircle2 } from 'lucide-react';
import { nativeService } from '../../services/nativeService';
import { syncQueue } from '../../services/offline/SyncQueue';

interface PullToRefreshProps {
  onRefresh: () => Promise<void>;
  children: React.ReactNode;
  disabled?: boolean;
}

export const PullToRefresh: React.FC<PullToRefreshProps> = ({
  onRefresh,
  children,
  disabled = false,
}) => {
  const [pullDistance, setPullDistance] = useState<number>(0);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  const startY = useRef<number>(0);
  const isPulling = useRef<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const PULL_THRESHOLD = 75;

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (disabled || isRefreshing) return;
    const scrollTop = containerRef.current?.scrollTop || window.scrollY || 0;
    if (scrollTop <= 5) {
      startY.current = e.touches[0].clientY;
      isPulling.current = true;
    }
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (!isPulling.current || disabled || isRefreshing) return;
    const currentY = e.touches[0].clientY;
    const diff = currentY - startY.current;

    if (diff > 0) {
      // Resistance curve calculation
      const resistance = Math.min(diff * 0.45, 110);
      setPullDistance(resistance);

      if (resistance >= PULL_THRESHOLD && pullDistance < PULL_THRESHOLD) {
        nativeService.hapticImpact('light');
      }
    }
  };

  const handleTouchEnd = async () => {
    if (!isPulling.current || disabled) return;
    isPulling.current = false;

    if (pullDistance >= PULL_THRESHOLD && !isRefreshing) {
      setIsRefreshing(true);
      setPullDistance(55);
      nativeService.hapticImpact('medium');

      try {
        // Flush pending sync queue items & execute custom refresh callback
        await syncQueue.processQueue();
        await onRefresh();

        setIsSuccess(true);
        nativeService.hapticNotification('success');
        setTimeout(() => {
          setIsSuccess(false);
          setIsRefreshing(false);
          setPullDistance(0);
        }, 800);
      } catch (err) {
        console.warn('Pull to refresh error:', err);
        setIsRefreshing(false);
        setPullDistance(0);
      }
    } else {
      setPullDistance(0);
    }
  };

  return (
    <div
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative min-h-full"
    >
      {/* Pull Indicator Banner */}
      <div
        className="absolute left-1/2 -translate-x-1/2 z-30 transition-transform duration-150 ease-out flex items-center justify-center"
        style={{
          transform: `translate(-50%, ${pullDistance - 45}px)`,
          opacity: pullDistance > 10 ? 1 : 0,
        }}
      >
        <div className="w-10 h-10 rounded-full bg-[var(--bg-main)] border border-[var(--border-main)] shadow-xl flex items-center justify-center text-[var(--brand-primary)]">
          {isRefreshing ? (
            <RefreshCw className="w-5 h-5 animate-spin" />
          ) : isSuccess ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          ) : (
            <RefreshCw
              className="w-5 h-5 transition-transform duration-200"
              style={{ transform: `rotate(${Math.min(pullDistance * 3, 360)}deg)` }}
            />
          )}
        </div>
      </div>

      {/* Main Content */}
      <div
        className="transition-transform duration-150 ease-out"
        style={{ transform: `translateY(${isRefreshing ? 50 : pullDistance}px)` }}
      >
        {children}
      </div>
    </div>
  );
};
