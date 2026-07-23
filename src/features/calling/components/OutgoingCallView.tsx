import React from 'react';
import { motion } from 'motion/react';
import { PhoneOff, User, Minimize2 } from 'lucide-react';
import { useCallStore } from '../stores/callStore';
import { callService } from '../services/CallService';

export const OutgoingCallView: React.FC = () => {
  const { status, receiver, setMinimized } = useCallStore();

  if (status !== 'RINGING_OUTGOING' || !receiver) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col justify-between p-6 select-none overflow-hidden">
      {/* Background Animated Gradient Blobs */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none animate-pulse" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between pt-2">
        <button
          onClick={() => setMinimized(true)}
          className="p-3 rounded-full bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-white"
        >
          <Minimize2 className="w-5 h-5" />
        </button>

        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-purple-300">
          CALLING...
        </span>

        <div className="w-11" />
      </div>

      {/* Receiver Info & Ringing Ripple */}
      <div className="relative z-10 flex flex-col items-center justify-center my-auto text-center">
        <div className="relative flex items-center justify-center my-8">
          <motion.div
            animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.1, 0.3] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute w-52 h-52 rounded-full bg-purple-500/20 border border-purple-400/30"
          />

          <div className="relative w-36 h-36 rounded-full bg-gradient-to-tr from-purple-600 to-blue-600 p-1 shadow-2xl flex items-center justify-center">
            <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center overflow-hidden">
              {receiver.avatarUrl ? (
                <img src={receiver.avatarUrl} alt={receiver.fullName} className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl font-bold text-white tracking-widest">
                  {receiver.fullName ? receiver.fullName.charAt(0) : <User className="w-16 h-16 text-slate-400" />}
                </span>
              )}
            </div>
          </div>
        </div>

        <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">{receiver.fullName}</h2>
        <div className="flex items-center gap-2 mt-1.5">
          <span className="px-3 py-0.5 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-300 text-xs font-mono font-bold">
            {receiver.homageId}
          </span>
          <span className="text-xs text-slate-400 font-medium capitalize">{receiver.role.toLowerCase()}</span>
        </div>

        <p className="text-sm text-purple-400 mt-6 font-medium animate-pulse">Ringing...</p>
      </div>

      {/* Cancel Button */}
      <div className="relative z-10 pb-10 flex justify-center">
        <button
          onClick={() => callService.endCall()}
          className="p-5 rounded-full bg-red-600 hover:bg-red-700 text-white shadow-xl shadow-red-600/40 transition-transform active:scale-95"
          title="Cancel Call"
        >
          <PhoneOff className="w-8 h-8" />
        </button>
      </div>
    </div>
  );
};
