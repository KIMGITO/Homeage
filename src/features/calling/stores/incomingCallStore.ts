import { create } from 'zustand';
import { CallParticipant, CallType } from '../types/call';

interface IncomingCallState {
  hasActiveIncomingCall: boolean;
  incomingCallId: string | null;
  incomingCaller: CallParticipant | null;
  incomingReceiver: CallParticipant | null;
  incomingCallType: CallType;
  ringtonePlaying: boolean;

  setIncomingCall: (callId: string, caller: CallParticipant, receiver: CallParticipant, callType?: CallType) => void;
  clearIncomingCall: () => void;
  setRingtonePlaying: (playing: boolean) => void;
}

export const useIncomingCallStore = create<IncomingCallState>((set) => ({
  hasActiveIncomingCall: false,
  incomingCallId: null,
  incomingCaller: null,
  incomingReceiver: null,
  incomingCallType: 'VOICE',
  ringtonePlaying: false,

  setIncomingCall: (incomingCallId, incomingCaller, incomingReceiver, incomingCallType = 'VOICE') =>
    set({
      hasActiveIncomingCall: true,
      incomingCallId,
      incomingCaller,
      incomingReceiver,
      incomingCallType,
      ringtonePlaying: true,
    }),

  clearIncomingCall: () =>
    set({
      hasActiveIncomingCall: false,
      incomingCallId: null,
      incomingCaller: null,
      incomingReceiver: null,
      ringtonePlaying: false,
    }),

  setRingtonePlaying: (ringtonePlaying) => set({ ringtonePlaying }),
}));
