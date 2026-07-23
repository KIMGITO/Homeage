import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mic, MicOff, Volume2, VolumeX, PhoneOff, Minimize2, Settings2, ShieldCheck, User } from 'lucide-react';
import { useCallStore } from '../stores/callStore';
import { callService } from '../services/CallService';
import { AudioDeviceSelectorSheet } from './AudioDeviceSelectorSheet';

export const ActiveCallView: React.FC = () => {
  const { receiver, caller, isMuted, isSpeakerOn, audioRoute, callDuration, setMinimized } = useCallStore();
  const [isDeviceSheetOpen, setIsDeviceSheetOpen] = useState(false);

  const targetUser = receiver || caller;

  const formatDuration = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col justify-between p-6 select-none overflow-hidden">
      {/* Background Animated Gradient Blobs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 translate-y-1/2 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Header Controls */}
      <div className="relative z-10 flex items-center justify-between pt-2">
        <button
          onClick={() => setMinimized(true)}
          className="p-3 rounded-full bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          title="Minimize Call"
        >
          <Minimize2 className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/80 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Encrypted Voice Call</span>
        </div>

        <button
          onClick={() => setIsDeviceSheetOpen(true)}
          className="p-3 rounded-full bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          title="Audio Output Device"
        >
          <Settings2 className="w-5 h-5" />
        </button>
      </div>

      {/* Main Avatar & Call Duration Info */}
      <div className="relative z-10 flex flex-col items-center justify-center my-auto text-center">
        {/* Animated Pulse Waves around Avatar */}
        <div className="relative flex items-center justify-center my-8">
          <motion.div
            animate={{ scale: [1, 1.25, 1], opacity: [0.3, 0.1, 0.3] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute w-56 h-56 rounded-full bg-blue-500/20 border border-blue-400/30"
          />
          <motion.div
            animate={{ scale: [1, 1.45, 1], opacity: [0.2, 0.05, 0.2] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute w-72 h-72 rounded-full bg-purple-500/10 border border-purple-400/20"
          />

          <div className="relative w-36 h-36 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 p-1 shadow-2xl flex items-center justify-center">
            <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center overflow-hidden">
              {targetUser?.avatarUrl ? (
                <img src={targetUser.avatarUrl} alt={targetUser.fullName} className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl font-bold text-white tracking-widest">
                  {targetUser?.fullName ? targetUser.fullName.charAt(0) : <User className="w-16 h-16 text-slate-400" />}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* User Details */}
        <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">{targetUser?.fullName || 'Homage Voice'}</h2>
        <div className="flex items-center gap-2 mt-1.5">
          <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-mono font-bold">
            {targetUser?.homageId || 'ID'}
          </span>
          <span className="text-xs text-slate-400 font-medium capitalize">{targetUser?.role?.toLowerCase() || 'User'}</span>
        </div>

        {/* Live Timer & Audio Status */}
        <div className="mt-6 flex flex-col items-center gap-1">
          <p className="text-3xl font-mono font-bold text-emerald-400 tracking-wider drop-shadow-sm">
            {formatDuration(callDuration)}
          </p>
          <span className="text-xs text-slate-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            Connected via WebRTC Audio • Route: {audioRoute}
          </span>
        </div>
      </div>

      {/* Bottom Control Bar */}
      <div className="relative z-10 pb-8 pt-4 max-w-sm mx-auto w-full">
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 backdrop-blur-xl shadow-2xl flex items-center justify-around">
          {/* Mute Button */}
          <button
            onClick={() => callService.toggleMute()}
            className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl transition-all ${
              isMuted
                ? 'bg-red-500/20 border border-red-500/40 text-red-400'
                : 'bg-slate-800 border border-slate-700 text-slate-200 hover:text-white'
            }`}
          >
            {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            <span className="text-[11px] font-medium">{isMuted ? 'Muted' : 'Mute'}</span>
          </button>

          {/* End Call Button */}
          <button
            onClick={() => callService.endCall()}
            className="p-4 rounded-full bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/40 transition-transform active:scale-95"
            title="End Call"
          >
            <PhoneOff className="w-8 h-8" />
          </button>

          {/* Speaker Button */}
          <button
            onClick={() => callService.toggleSpeaker()}
            className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl transition-all ${
              isSpeakerOn
                ? 'bg-blue-600/20 border border-blue-500/40 text-blue-400'
                : 'bg-slate-800 border border-slate-700 text-slate-200 hover:text-white'
            }`}
          >
            {isSpeakerOn ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
            <span className="text-[11px] font-medium">{isSpeakerOn ? 'Speaker' : 'Earpiece'}</span>
          </button>
        </div>
      </div>

      <AudioDeviceSelectorSheet isOpen={isDeviceSheetOpen} onClose={() => setIsDeviceSheetOpen(false)} />
    </div>
  );
};
