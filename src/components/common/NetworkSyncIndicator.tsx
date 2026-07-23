import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, CheckCircle2, RefreshCw, AlertCircle } from 'lucide-react';
import { networkService, NetworkStateInfo } from '../../services/network/NetworkService';
import { syncQueue, SyncQueueItem } from '../../services/offline/SyncQueue';
import { nativeService } from '../../services/nativeService';

export type SyncBadgeState = 'synced' | 'syncing' | 'waiting' | 'offline' | 'failed';

export const NetworkSyncIndicator: React.FC = () => {
  const [networkInfo, setNetworkInfo] = useState<NetworkStateInfo>(networkService.getStatus());
  const [queueItems, setQueueItems] = useState<SyncQueueItem[]>(syncQueue.getQueue());
  const [wasOffline, setWasOffline] = useState<boolean>(false);
  const [showConnectedSuccess, setShowConnectedSuccess] = useState<boolean>(false);

  useEffect(() => {
    networkService.initialize();

    const unsubNetwork = networkService.subscribe((info) => {
      setNetworkInfo(info);
      if (!info.isConnected) {
        setWasOffline(true);
        setShowConnectedSuccess(false);
      } else if (wasOffline && info.isConnected) {
        setShowConnectedSuccess(true);
        nativeService.hapticNotification('success');
        const timer = setTimeout(() => {
          setShowConnectedSuccess(false);
          setWasOffline(false);
        }, 4000);
        return () => clearTimeout(timer);
      }
    });

    const unsubQueue = syncQueue.subscribe((items) => {
      setQueueItems(items);
    });

    return () => {
      unsubNetwork();
      unsubQueue();
    };
  }, [wasOffline]);

  const pendingCount = queueItems.filter((i) => i.status === 'pending' || i.status === 'syncing').length;
  const failedCount = queueItems.filter((i) => i.status === 'failed').length;

  // Determine indicator display
  if (!networkInfo.isConnected) {
    return (
      <div className="fixed top-2.5 left-1/2 -translate-x-1/2 z-50 animate-slide-down">
        <div className="px-3 py-1 rounded-full bg-slate-800/90 dark:bg-slate-900/90 backdrop-blur-md text-slate-300 border border-slate-700/60 shadow-lg flex items-center space-x-1.5 text-[11px] font-extrabold tracking-wide">
          <WifiOff className="w-3.5 h-3.5 text-slate-400 animate-pulse" />
          <span>📶 Offline Mode</span>
          {pendingCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[9px]">
              {pendingCount} queued
            </span>
          )}
        </div>
      </div>
    );
  }

  if (failedCount > 0) {
    return (
      <div className="fixed top-2.5 left-1/2 -translate-x-1/2 z-50 animate-slide-down">
        <div className="px-3 py-1 rounded-full bg-rose-950/90 backdrop-blur-md text-rose-200 border border-rose-800/60 shadow-lg flex items-center space-x-1.5 text-[11px] font-extrabold">
          <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
          <span>⚠ Sync Failed</span>
          <button
            onClick={() => syncQueue.processQueue()}
            className="ml-1 text-[9px] underline uppercase tracking-wider text-rose-300 hover:text-white"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (pendingCount > 0) {
    return (
      <div className="fixed top-2.5 left-1/2 -translate-x-1/2 z-50 animate-slide-down">
        <div className="px-3 py-1 rounded-full bg-amber-950/90 backdrop-blur-md text-amber-200 border border-amber-800/60 shadow-lg flex items-center space-x-1.5 text-[11px] font-extrabold">
          <RefreshCw className="w-3.5 h-3.5 text-amber-400 animate-spin" />
          <span>Syncing changes...</span>
        </div>
      </div>
    );
  }

  if (showConnectedSuccess) {
    return (
      <div className="fixed top-2.5 left-1/2 -translate-x-1/2 z-50 animate-slide-down">
        <div className="px-3 py-1 rounded-full bg-emerald-950/90 backdrop-blur-md text-emerald-200 border border-emerald-800/60 shadow-lg flex items-center space-x-1.5 text-[11px] font-extrabold">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>🟢 Connected & Up to Date</span>
        </div>
      </div>
    );
  }

  return null;
};
