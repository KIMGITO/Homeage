import React, { useState, useEffect } from 'react';
import { WifiOff, Lock } from 'lucide-react';
import { networkService } from '../../services/network/NetworkService';

interface OfflineFeatureGuardProps {
  featureName?: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const OfflineFeatureGuard: React.FC<OfflineFeatureGuardProps> = ({
  featureName = 'This feature',
  children,
  fallback,
}) => {
  const [isOnline, setIsOnline] = useState<boolean>(networkService.isOnline());

  useEffect(() => {
    return networkService.subscribe((info) => {
      setIsOnline(info.isConnected);
    });
  }, []);

  if (isOnline) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  return (
    <div className="p-4 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-main)] text-center space-y-3 shadow-sm my-2">
      <div className="w-10 h-10 mx-auto rounded-full bg-slate-500/10 text-slate-400 flex items-center justify-center">
        <WifiOff className="w-5 h-5" />
      </div>
      <div>
        <h4 className="text-xs font-black text-[var(--text-main)] flex items-center justify-center space-x-1">
          <Lock className="w-3.5 h-3.5 text-amber-500 mr-1" />
          <span>📶 Internet Required</span>
        </h4>
        <p className="text-[11px] text-[var(--text-muted)] mt-1">
          {featureName} is unavailable while offline. Please check your internet connection.
        </p>
      </div>
    </div>
  );
};
