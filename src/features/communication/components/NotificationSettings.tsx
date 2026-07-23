import React from 'react';
import { usePreferenceStore } from '../stores/preferenceStore';
import { useAuthStore } from '../../../stores/authStore';
import { Bell, ShieldAlert, Volume2, Smartphone, Moon, Zap, Mail, Check, RotateCcw } from 'lucide-react';

export const NotificationSettings: React.FC = () => {
  const { currentUser } = useAuthStore();
  const userId = currentUser?.id || 'usr-guest';
  const { preferences, updatePreferences, resetPreferences } = usePreferenceStore();

  const handleToggle = (key: keyof typeof preferences) => {
    updatePreferences({ [key]: !preferences[key] });
  };

  return (
    <div className="space-y-4 py-2 text-left">
      {/* Master Toggle */}
      <div className="p-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-main)] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-[var(--text-main)]">Master Notifications</h4>
            <p className="text-[10px] text-[var(--text-muted)] mt-0.5">Allow or block all app notifications</p>
          </div>
        </div>
        <button
          onClick={() => handleToggle('masterEnabled')}
          className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
            preferences.masterEnabled ? 'bg-[var(--brand-primary)]' : 'bg-slate-300 dark:bg-slate-700'
          }`}
        >
          <div
            className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
              preferences.masterEnabled ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Category Toggles */}
      <div className="p-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-main)] space-y-3">
        <h4 className="text-xs font-bold text-[var(--text-main)] border-b border-[var(--border-main)] pb-2">
          Notification Categories
        </h4>

        {[
          { key: 'messagesEnabled', label: 'Direct & Group Messages', desc: 'Chat messages from riders/dispatchers' },
          { key: 'deliveriesEnabled', label: 'Delivery Updates', desc: 'Assignments, pick-up & completions' },
          { key: 'walletEnabled', label: 'Wallet & COD Alerts', desc: 'Commissions, payouts & COD reconciliations' },
          { key: 'bonusesEnabled', label: 'Bonuses & Incentives', desc: 'Performance bonuses and target alerts' },
          { key: 'systemAlertsEnabled', label: 'System Alerts', desc: 'Account approvals, suspensions, security' },
        ].map((item) => (
          <div key={item.key} className="flex items-center justify-between py-1">
            <div>
              <p className="text-xs font-semibold text-[var(--text-main)]">{item.label}</p>
              <p className="text-[10px] text-[var(--text-muted)]">{item.desc}</p>
            </div>
            <button
              onClick={() => handleToggle(item.key as any)}
              className={`w-9 h-5 rounded-full transition-colors relative p-0.5 ${
                preferences[item.key as keyof typeof preferences]
                  ? 'bg-emerald-500'
                  : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${
                  preferences[item.key as keyof typeof preferences] ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        ))}
      </div>

      {/* Delivery Channels */}
      <div className="p-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-main)] space-y-3">
        <h4 className="text-xs font-bold text-[var(--text-main)] border-b border-[var(--border-main)] pb-2">
          Delivery Channels
        </h4>

        <div className="grid grid-cols-3 gap-2">
          {[
            { key: 'inAppNotifications', label: 'In-App', icon: Bell },
            { key: 'pushNotifications', label: 'FCM Push', icon: Smartphone },
            { key: 'emailNotifications', label: 'Email', icon: Mail },
          ].map((channel) => {
            const Icon = channel.icon;
            const active = preferences[channel.key as keyof typeof preferences];
            return (
              <button
                key={channel.key}
                onClick={() => handleToggle(channel.key as any)}
                className={`p-2.5 rounded-xl border text-center flex flex-col items-center justify-center transition-all ${
                  active
                    ? 'bg-[var(--brand-primary)]/10 border-[var(--brand-primary)] text-[var(--brand-primary)] font-bold'
                    : 'bg-[var(--bg-surface)] border-[var(--border-main)] text-[var(--text-muted)]'
                }`}
              >
                <Icon className="w-4 h-4 mb-1" />
                <span className="text-[10px]">{channel.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sound & Quiet Hours */}
      <div className="p-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-main)] space-y-3">
        <h4 className="text-xs font-bold text-[var(--text-main)] border-b border-[var(--border-main)] pb-2">
          Sound & Quiet Hours
        </h4>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-slate-500" />
            <span className="text-xs font-medium text-[var(--text-main)]">Sound Effects</span>
          </div>
          <button
            onClick={() => handleToggle('soundEnabled')}
            className={`w-9 h-5 rounded-full transition-colors relative p-0.5 ${
              preferences.soundEnabled ? 'bg-indigo-500' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${
                preferences.soundEnabled ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-slate-500" />
            <span className="text-xs font-medium text-[var(--text-main)]">Vibration</span>
          </div>
          <button
            onClick={() => handleToggle('vibrationEnabled')}
            className={`w-9 h-5 rounded-full transition-colors relative p-0.5 ${
              preferences.vibrationEnabled ? 'bg-indigo-500' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${
                preferences.vibrationEnabled ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            <Moon className="w-4 h-4 text-indigo-500" />
            <span className="text-xs font-medium text-[var(--text-main)]">Do Not Disturb Mode</span>
          </div>
          <button
            onClick={() => handleToggle('doNotDisturb')}
            className={`w-9 h-5 rounded-full transition-colors relative p-0.5 ${
              preferences.doNotDisturb ? 'bg-rose-500' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${
                preferences.doNotDisturb ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          onClick={() => resetPreferences(userId)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-main)] text-[10px] font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset to Defaults
        </button>
      </div>
    </div>
  );
};
