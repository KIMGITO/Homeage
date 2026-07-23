import React from 'react';
import { motion } from 'motion/react';
import { Volume2, Smartphone, Bluetooth, Headphones, Check, X } from 'lucide-react';
import { AudioRoute } from '../types/call';
import { useCallStore } from '../stores/callStore';
import { callService } from '../services/CallService';

interface AudioDeviceSelectorSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AudioDeviceSelectorSheet: React.FC<AudioDeviceSelectorSheetProps> = ({ isOpen, onClose }) => {
  const { audioRoute } = useCallStore();

  if (!isOpen) return null;

  const routes: { id: AudioRoute; label: string; icon: any; description: string }[] = [
    {
      id: 'SPEAKER',
      label: 'Speakerphone',
      icon: Volume2,
      description: 'Loudspeaker output for hands-free audio',
    },
    {
      id: 'RECEIVER',
      label: 'Earpiece',
      icon: Smartphone,
      description: 'Standard phone receiver earpiece',
    },
    {
      id: 'BLUETOOTH',
      label: 'Bluetooth Device',
      icon: Bluetooth,
      description: 'Connected wireless headset or vehicle system',
    },
    {
      id: 'HEADSET',
      label: 'Wired Headset',
      icon: Headphones,
      description: '3.5mm or USB-C audio device',
    },
  ];

  const handleSelect = (route: AudioRoute) => {
    callService.setAudioRoute(route);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-md p-4">
      <motion.div
        initial={{ y: 200, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 200, opacity: 0 }}
        className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-5 text-white shadow-2xl"
      >
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
          <div>
            <h3 className="font-bold text-lg text-slate-100">Audio Output Device</h3>
            <p className="text-xs text-slate-400">Select where call audio is routed</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          {routes.map((r) => {
            const Icon = r.icon;
            const isSelected = audioRoute === r.id;
            return (
              <button
                key={r.id}
                onClick={() => handleSelect(r.id)}
                className={`w-full flex items-center justify-between p-3.5 rounded-2xl border transition-all text-left ${
                  isSelected
                    ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                    : 'bg-slate-800/50 border-slate-800 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${isSelected ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{r.label}</p>
                    <p className="text-xs text-slate-400">{r.description}</p>
                  </div>
                </div>
                {isSelected && <Check className="w-5 h-5 text-blue-400" />}
              </button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};
