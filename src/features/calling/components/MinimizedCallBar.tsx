import React from 'react';
import { motion } from 'motion/react';
import { Phone, PhoneOff, MicOff, Volume2, Maximize2 } from 'lucide-react';
import { useCallStore } from '../stores/callStore';
import { callService } from '../services/CallService';

export const MinimizedCallBar: React.FC = () => {
  const { status, receiver, caller, isMuted, callDuration, setMinimized } = useCallStore();

  if (status === 'IDLE' || status === 'ENDED' || status === 'DECLINED') return null;

  const otherUser = receiver || caller;
  const formatDuration = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -50, opacity: 0 }}
      className="fixed top-3 left-3 right-3 z-50 max-w-lg mx-auto"
    >
      <div className="bg-slate-900/90 backdrop-blur-xl border border-blue-500/30 rounded-2xl p-3 shadow-2xl flex items-center justify-between text-white">
        <div
          onClick={() => setMinimized(false)}
          className="flex items-center gap-3 cursor-pointer flex-1 min-w-0 pr-2"
        >
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center font-bold text-sm text-white shadow-md">
              {otherUser?.fullName ? otherUser.fullName.charAt(0) : 'H'}
            </div>
            {status === 'ACTIVE' && (
              <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-slate-900 rounded-full animate-pulse" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-sm truncate">{otherUser?.fullName || 'Homage Voice'}</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                {otherUser?.homageId || 'CALL'}
              </span>
            </div>
            <p className="text-xs text-slate-300 flex items-center gap-1.5 font-mono">
              {status === 'ACTIVE' ? (
                <>
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  {formatDuration(callDuration)}
                </>
              ) : (
                <span className="text-amber-300 font-sans">Connecting...</span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isMuted && (
            <span className="p-1.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
              <MicOff className="w-3.5 h-3.5" />
            </span>
          )}

          <button
            onClick={() => setMinimized(false)}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
            title="Return to Call"
          >
            <Maximize2 className="w-4 h-4" />
          </button>

          <button
            onClick={() => callService.endCall()}
            className="p-2 rounded-xl bg-red-600 hover:bg-red-700 text-white transition-colors"
            title="End Call"
          >
            <PhoneOff className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
