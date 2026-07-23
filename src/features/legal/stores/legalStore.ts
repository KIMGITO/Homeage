import { create } from 'zustand';
import { TermsAcceptanceRecord, CURRENT_TERMS_VERSION } from '../types/legal';

const LEGAL_STORAGE_KEY = 'homage_terms_acceptance_records_v1';

interface LegalState {
  records: Record<string, TermsAcceptanceRecord>; // userId -> record
  hasUserAccepted: (userId: string) => boolean;
  acceptTerms: (userId: string, record: Partial<TermsAcceptanceRecord>) => void;
  getRecord: (userId: string) => TermsAcceptanceRecord | null;
}

export const useLegalStore = create<LegalState>((set, get) => {
  const loadRecords = (): Record<string, TermsAcceptanceRecord> => {
    try {
      const raw = localStorage.getItem(LEGAL_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return {};
  };

  return {
    records: loadRecords(),

    hasUserAccepted: (userId: string) => {
      if (!userId) return false;
      const rec = get().records[userId];
      if (!rec) return false;
      return rec.hasAccepted && rec.termsVersion === CURRENT_TERMS_VERSION;
    },

    acceptTerms: (userId: string, extraData: Partial<TermsAcceptanceRecord>) => {
      const existing = get().records;
      const newRecord: TermsAcceptanceRecord = {
        userId,
        termsVersion: CURRENT_TERMS_VERSION,
        acceptedAt: new Date().toISOString(),
        deviceInfo: typeof navigator !== 'undefined' ? navigator.userAgent : 'Mobile Native Client',
        ipAddress: extraData.ipAddress || '197.232.48.112 (Nairobi Node)',
        hasAccepted: true,
        ...extraData,
      };

      const updated = { ...existing, [userId]: newRecord };
      set({ records: updated });
      try {
        localStorage.setItem(LEGAL_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to save legal acceptance', e);
      }
    },

    getRecord: (userId: string) => {
      return get().records[userId] || null;
    },
  };
});
