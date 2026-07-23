import React, { useState, useEffect } from 'react';
import { BottomSheet } from '../../../components/mobile/BottomSheet';
import { AppSelect } from '../../../components/common/AppSelect';
import { useAuthStore } from '../../../stores/authStore';
import { NotificationPreferenceService } from '../../../services/NotificationPreferenceService';
import { NotificationSoundService, SoundType } from '../../../services/NotificationSoundService';
import { NotificationPreferences, CategoryPreference } from '../types/communication';
import { nativeService } from '../../../services/nativeService';
import {
  Bell,
  Volume2,
  VolumeX,
  Vibrate,
  Play,
  Moon,
  Clock,
  Shield,
  MessageSquare,
  Package,
  Bike,
  Phone,
  PhoneOff,
  DollarSign,
  AlertCircle,
  Megaphone,
  Check,
} from 'lucide-react';

interface NotificationSettingsSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORY_ICONS: Record<string, any> = {
  'New Messages': MessageSquare,
  'New Deliveries': Package,
  'Rider Assignments': Bike,
  'Call Notifications': Phone,
  'Missed Calls': PhoneOff,
  'Delivery Updates': Package,
  'Wallet Updates': DollarSign,
  'System Alerts': AlertCircle,
  'Promotional Messages': Megaphone,
};

const AVAILABLE_SOUNDS: { id: SoundType; label: string }[] = [
  { id: 'message', label: 'Message Pop' },
  { id: 'delivery_request', label: 'Delivery Chime' },
  { id: 'ringtone', label: 'Call Ringtone' },
  { id: 'missed_call', label: 'Missed Tone' },
  { id: 'success', label: 'Success Tri-Tone' },
  { id: 'warning', label: 'Warning Beep' },
  { id: 'error', label: 'Error Buzz' },
];

export const NotificationSettingsSheet: React.FC<NotificationSettingsSheetProps> = ({
  isOpen,
  onClose,
}) => {
  const { currentUser } = useAuthStore();
  const userId = currentUser?.id || 'usr-default';

  const [prefs, setPrefs] = useState<NotificationPreferences>(() =>
    NotificationPreferenceService.getPreferences(userId)
  );

  useEffect(() => {
    if (isOpen) {
      setPrefs(NotificationPreferenceService.getPreferences(userId));
    }
  }, [isOpen, userId]);

  const handleToggleMaster = (key: keyof NotificationPreferences) => {
    nativeService.hapticImpact('light');
    const updated = { ...prefs, [key]: !prefs[key] };
    setPrefs(updated);
    NotificationPreferenceService.savePreferences(updated);
  };

  const handleCategoryToggle = (categoryName: string, subKey: keyof CategoryPreference) => {
    nativeService.hapticImpact('light');
    const categorySettings = { ...(prefs.categorySettings || {}) };
    const currentCat = categorySettings[categoryName] || {
      enabled: true,
      soundEnabled: true,
      vibrationEnabled: true,
      popupEnabled: true,
      soundTone: 'message',
    };

    const updatedCat = { ...currentCat, [subKey]: !currentCat[subKey] };
    categorySettings[categoryName] = updatedCat;

    const updatedPrefs = { ...prefs, categorySettings };
    setPrefs(updatedPrefs);
    NotificationPreferenceService.savePreferences(updatedPrefs);
  };

  const handleSoundToneChange = (categoryName: string, tone: string) => {
    nativeService.hapticImpact('light');
    const categorySettings = { ...(prefs.categorySettings || {}) };
    const currentCat = categorySettings[categoryName] || {
      enabled: true,
      soundEnabled: true,
      vibrationEnabled: true,
      popupEnabled: true,
      soundTone: 'message',
    };

    categorySettings[categoryName] = { ...currentCat, soundTone: tone };
    const updatedPrefs = { ...prefs, categorySettings };
    setPrefs(updatedPrefs);
    NotificationPreferenceService.savePreferences(updatedPrefs);

    // Play instant audio preview
    NotificationSoundService.playSound(tone as SoundType);
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Notification & Sound Preferences">
      <div className="space-y-4 pb-6 text-xs">
        
        {/* Master Controls */}
        <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-[var(--text-main)] text-xs">Master Push Notifications</div>
                <div className="text-[10px] text-[var(--text-muted)]">Enable or pause all system alerts</div>
              </div>
            </div>
            <button
              onClick={() => handleToggleMaster('masterEnabled')}
              className={`w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                prefs.masterEnabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                  prefs.masterEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Moon className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-[var(--text-main)] text-xs">Do Not Disturb</div>
                <div className="text-[10px] text-[var(--text-muted)]">Silence all sounds & call ringtones</div>
              </div>
            </div>
            <button
              onClick={() => handleToggleMaster('doNotDisturb')}
              className={`w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                prefs.doNotDisturb ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                  prefs.doNotDisturb ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Categories Section */}
        <div className="space-y-2">
          <div className="px-1 font-extrabold text-[11px] text-[var(--text-muted)] tracking-wider uppercase">
            Notification Categories & Sound Customization
          </div>

          <div className="space-y-2.5">
            {Object.keys(prefs.categorySettings || {}).map((catName) => {
              const catConfig = prefs.categorySettings?.[catName] || {
                enabled: true,
                soundEnabled: true,
                vibrationEnabled: true,
                popupEnabled: true,
                soundTone: 'message',
              };
              const Icon = CATEGORY_ICONS[catName] || Bell;

              return (
                <div
                  key={catName}
                  className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-slate-200 dark:border-slate-800 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-[var(--text-main)] flex items-center justify-center">
                        <Icon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      </div>
                      <span className="font-extrabold text-xs text-[var(--text-main)]">{catName}</span>
                    </div>

                    <button
                      onClick={() => handleCategoryToggle(catName, 'enabled')}
                      className={`w-10 h-5.5 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                        catConfig.enabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <div
                        className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transform transition-transform ${
                          catConfig.enabled ? 'translate-x-4.5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {catConfig.enabled && (
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60 space-y-2 text-[11px]">
                      {/* Channel Options */}
                      <div className="flex items-center justify-between gap-1 text-[var(--text-muted)]">
                        {/* Sound Toggle */}
                        <button
                          type="button"
                          onClick={() => handleCategoryToggle(catName, 'soundEnabled')}
                          className={`flex-1 py-1.5 px-2 rounded-xl flex items-center justify-center gap-1 font-bold border transition-all cursor-pointer ${
                            catConfig.soundEnabled
                              ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-transparent'
                          }`}
                        >
                          <Volume2 className="w-3.5 h-3.5" /> Sound
                        </button>

                        {/* Vibration Toggle */}
                        <button
                          type="button"
                          onClick={() => handleCategoryToggle(catName, 'vibrationEnabled')}
                          className={`flex-1 py-1.5 px-2 rounded-xl flex items-center justify-center gap-1 font-bold border transition-all cursor-pointer ${
                            catConfig.vibrationEnabled
                              ? 'bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-800'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-transparent'
                          }`}
                        >
                          <Vibrate className="w-3.5 h-3.5" /> Vibrate
                        </button>

                        {/* Popup Banner Toggle */}
                        <button
                          type="button"
                          onClick={() => handleCategoryToggle(catName, 'popupEnabled')}
                          className={`flex-1 py-1.5 px-2 rounded-xl flex items-center justify-center gap-1 font-bold border transition-all cursor-pointer ${
                            catConfig.popupEnabled
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-transparent'
                          }`}
                        >
                          <Bell className="w-3.5 h-3.5" /> Popup
                        </button>
                      </div>

                      {/* Sound Tone Picker */}
                      {catConfig.soundEnabled && (
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="text-[10px] font-bold text-[var(--text-muted)]">Tone Sound:</span>
                          <div className="flex items-center gap-1 flex-1 max-w-[220px]">
                            <AppSelect
                              options={AVAILABLE_SOUNDS.map((s) => ({ value: s.id, label: s.label }))}
                              value={catConfig.soundTone}
                              onChange={(val) => handleSoundToneChange(catName, String(val))}
                              isSearchable={false}
                            />
                            <button
                              type="button"
                              onClick={() => NotificationSoundService.playSound(catConfig.soundTone as SoundType)}
                              title="Preview Tone"
                              className="p-2 rounded-2xl bg-indigo-600 text-white hover:bg-indigo-700 transition-transform active:scale-90 cursor-pointer shrink-0"
                            >
                              <Play className="w-3.5 h-3.5 fill-current" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </BottomSheet>
  );
};
