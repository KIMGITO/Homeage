import { create } from 'zustand';
import { CallSignalingPayload } from '../types/call';

interface SignallingState {
  isConnectedToSignalling: boolean;
  channelName: string | null;
  lastReceivedSignal: CallSignalingPayload | null;
  signalQueue: CallSignalingPayload[];

  setSignallingConnected: (connected: boolean, channelName?: string | null) => void;
  handleIncomingSignal: (signal: CallSignalingPayload) => void;
  clearSignalQueue: () => void;
  resetSignalling: () => void;
}

export const useSignallingStore = create<SignallingState>((set) => ({
  isConnectedToSignalling: false,
  channelName: null,
  lastReceivedSignal: null,
  signalQueue: [],

  setSignallingConnected: (isConnectedToSignalling, channelName = null) =>
    set({ isConnectedToSignalling, channelName }),

  handleIncomingSignal: (signal) =>
    set((state) => ({
      lastReceivedSignal: signal,
      signalQueue: [...state.signalQueue, signal],
    })),

  clearSignalQueue: () => set({ signalQueue: [] }),

  resetSignalling: () =>
    set({
      isConnectedToSignalling: false,
      channelName: null,
      lastReceivedSignal: null,
      signalQueue: [],
    }),
}));
