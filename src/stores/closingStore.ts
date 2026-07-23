import { create } from 'zustand';
import { DailyClosing } from '../features/closing/types/closing';
import { INITIAL_DAILY_CLOSINGS } from '../services/mockData';

interface ClosingState {
  dailyClosings: DailyClosing[];
  performDailyClosing: (closingData: Omit<DailyClosing, 'id' | 'closedAt' | 'isClosed'>) => DailyClosing;
}

export const useClosingStore = create<ClosingState>((set) => ({
  dailyClosings: INITIAL_DAILY_CLOSINGS,

  performDailyClosing: (closingData) => {
    const newClosing: DailyClosing = {
      ...closingData,
      id: `CLS-${closingData.date}`,
      closedAt: new Date().toISOString(),
      isClosed: true,
    };

    set((state) => ({ dailyClosings: [newClosing, ...state.dailyClosings] }));
    return newClosing;
  },
}));
