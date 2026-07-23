import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Phone, PhoneOff, User, VolumeX, Volume2 } from 'lucide-react';
import { useCallStore } from '../stores/callStore';
import { callService } from '../services/CallService';
import { incomingCallService } from '../services/IncomingCallService';

export const IncomingCallModal: React.FC = () => {
  const { status, caller } = useCallStore();
  const [isRingtoneMuted, setIsRingtoneMuted] = useState(false);

  if (status !== 'RINGING_INCOMING' || !caller) return null;

  const handleToggleMute = () => {
    const muted = incomingCallService.toggleMute();
    setIsRingtoneMuted(muted);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 text-white flex flex-col justify-between p-6 select-none overflow-hidden backdrop-blur-2xl">
      {/* Background Pulsing Halo */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none animate-pulse" />

      {/* Top Banner */}
      <div className="relative z-10 flex items-center justify-center pt-4">
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-semibold tracking-wide">
          <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
          <span>INCOMING HOMAGE VOICE CALL</span>
        </div>
      </div>

      {/* Caller Details & Ringing Animation */}
      <div className="relative z-10 flex flex-col items-center justify-center my-auto text-center">
        <div className="relative flex items-center justify-center my-8">
          <motion.div
            animate={{ scale: [1, 1.35, 1], opacity: [0.4, 0.1, 0.4] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute w-52 h-52 rounded-full bg-emerald-500/20 border border-emerald-400/40"
          />
          <motion.div
            animate={{ scale: [1, 1.6, 1], opacity: [0.2, 0.05, 0.2] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute w-68 h-68 rounded-full bg-blue-500/15 border border-blue-400/20"
          />

          <div className="relative w-36 h-36 rounded-full bg-gradient-to-tr from-emerald-500 via-teal-500 to-blue-600 p-1 shadow-2xl flex items-center justify-center">
            <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center overflow-hidden">
              {caller.avatarUrl ? (
                <img src={caller.avatarUrl} alt={caller.fullName} className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl font-bold text-white tracking-widest">
                  {caller.fullName ? caller.fullName.charAt(0) : <User className="w-16 h-16 text-slate-400" />}
                </span>
              )}
            </div>
          </div>
        </div>

        <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">{caller.fullName}</h2>
        <div className="flex items-center gap-2 mt-1.5">
          <span className="px-3 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-mono font-bold">
            {caller.homageId}
          </span>
          <span className="text-xs text-slate-400 font-medium capitalize">{caller.role.toLowerCase()}</span>
        </div>

        {caller.phone && <p className="text-xs text-slate-400 mt-2 font-mono">{caller.phone}</p>}
      </div>

      {/* Accept / Decline / Mute Action Controls */}
      <div className="relative z-10 pb-10 max-w-xs mx-auto w-full">
        <div className="flex items-center justify-between px-2">
          {/* Decline Button */}
          <div className="flex flex-col items-center gap-2">
            <button
              onClick={() => callService.declineCall()}
              className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-xl shadow-red-600/40 transition-transform active:scale-95 cursor-pointer"
            >
              <PhoneOff className="w-7 h-7" />
            </button>
            <span className="text-[11px] font-semibold text-slate-300">Decline</span>
          </div>

          {/* Mute Ringtone Button */}
          <div className="flex flex-col items-center gap-2">
            <button
              onClick={handleToggleMute}
              className={`w-14 h-14 rounded-full ${
                isRingtoneMuted ? 'bg-amber-500/30 text-amber-300 border border-amber-500/50' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              } flex items-center justify-center transition-all active:scale-95 cursor-pointer`}
            >
              {isRingtoneMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
            </button>
            <span className="text-[11px] font-semibold text-slate-400">
              {isRingtoneMuted ? 'Unmute' : 'Mute'}
            </span>
          </div>

          {/* Accept Button */}
          <div className="flex flex-col items-center gap-2">
            <button
              onClick={() => callService.acceptCall()}
              className="w-16 h-16 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shadow-xl shadow-emerald-500/40 transition-transform active:scale-95 animate-bounce cursor-pointer"
            >
              <Phone className="w-7 h-7" />
            </button>
            <span className="text-[11px] font-semibold text-emerald-400">Accept</span>
          </div>
        </div>
      </div>
    </div>
  );
};
