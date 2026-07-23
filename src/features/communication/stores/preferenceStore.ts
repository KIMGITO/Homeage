import { create } from 'zustand';
import { NotificationPreferences } from '../types/communication';
import { PreferenceService, DEFAULT_PREFERENCES } from '../services/PreferenceService';

interface PreferenceState {
  preferences: NotificationPreferences;

  loadPreferences: (userId: string) => void;
  updatePreferences: (updates: Partial<NotificationPreferences>) => void;
  resetPreferences: (userId: string) => void;
}

export const usePreferenceStore = create<PreferenceState>((set, get) => ({
  preferences: DEFAULT_PREFERENCES,

  loadPreferences: (userId) => {
    const prefs = PreferenceService.getPreferences(userId);
    set({ preferences: prefs });
  },

  updatePreferences: (updates) => {
    const current = get().preferences;
    const updated = { ...current, ...updates };
    set({ preferences: updated });
    PreferenceService.savePreferences(updated);
  },

  resetPreferences: (userId) => {
    const reset = { ...DEFAULT_PREFERENCES, userId };
    set({ preferences: reset });
    PreferenceService.savePreferences(reset);
  },
}));
