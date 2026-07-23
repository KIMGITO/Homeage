import { create } from 'zustand';
import { CallStatus, CallType, AudioRoute, CallParticipant } from '../types/call';

interface CallState {
  currentCallId: string | null;
  status: CallStatus;
  callType: CallType;
  caller: CallParticipant | null;
  receiver: CallParticipant | null;
  isMuted: boolean;
  isSpeakerOn: boolean;
  audioRoute: AudioRoute;
  isMinimized: boolean;
  callDuration: number;
  startedAt: string | null;
  videoEnabled: boolean; // Future-ready architecture for video calls

  // Actions
  initiateCall: (caller: CallParticipant, receiver: CallParticipant, callType?: CallType) => string;
  receiveIncomingCall: (callId: string, caller: CallParticipant, receiver: CallParticipant, callType?: CallType) => void;
  acceptCall: () => void;
  declineCall: () => void;
  endCall: () => void;
  toggleMute: () => void;
  toggleSpeaker: () => void;
  setAudioRoute: (route: AudioRoute) => void;
  setMinimized: (minimized: boolean) => void;
  tickDuration: () => void;
  resetCall: () => void;
}

export const useCallStore = create<CallState>((set, get) => ({
  currentCallId: null,
  status: 'IDLE',
  callType: 'VOICE',
  caller: null,
  receiver: null,
  isMuted: false,
  isSpeakerOn: true,
  audioRoute: 'SPEAKER',
  isMinimized: false,
  callDuration: 0,
  startedAt: null,
  videoEnabled: false,

  initiateCall: (caller, receiver, callType = 'VOICE') => {
    const callId = `call-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    set({
      currentCallId: callId,
      status: 'RINGING_OUTGOING',
      callType,
      caller,
      receiver,
      isMuted: false,
      isSpeakerOn: true,
      audioRoute: 'SPEAKER',
      isMinimized: false,
      callDuration: 0,
      startedAt: null,
      videoEnabled: false,
    });
    return callId;
  },

  receiveIncomingCall: (callId, caller, receiver, callType = 'VOICE') => {
    set({
      currentCallId: callId,
      status: 'RINGING_INCOMING',
      callType,
      caller,
      receiver,
      isMuted: false,
      isSpeakerOn: true,
      audioRoute: 'SPEAKER',
      isMinimized: false,
      callDuration: 0,
      startedAt: null,
      videoEnabled: false,
    });
  },

  acceptCall: () => {
    const now = new Date().toISOString();
    set({
      status: 'ACTIVE',
      startedAt: now,
      callDuration: 0,
    });
  },

  declineCall: () => {
    set({ status: 'DECLINED' });
    setTimeout(() => {
      get().resetCall();
    }, 1200);
  },

  endCall: () => {
    set({ status: 'ENDED' });
    setTimeout(() => {
      get().resetCall();
    }, 1200);
  },

  toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),

  toggleSpeaker: () =>
    set((state) => {
      const nextSpeaker = !state.isSpeakerOn;
      return {
        isSpeakerOn: nextSpeaker,
        audioRoute: nextSpeaker ? 'SPEAKER' : 'RECEIVER',
      };
    }),

  setAudioRoute: (route) =>
    set({
      audioRoute: route,
      isSpeakerOn: route === 'SPEAKER',
    }),

  setMinimized: (minimized) => set({ isMinimized: minimized }),

  tickDuration: () =>
    set((state) => ({
      callDuration: state.status === 'ACTIVE' ? state.callDuration + 1 : state.callDuration,
    })),

  resetCall: () =>
    set({
      currentCallId: null,
      status: 'IDLE',
      caller: null,
      receiver: null,
      isMuted: false,
      isSpeakerOn: true,
      audioRoute: 'SPEAKER',
      isMinimized: false,
      callDuration: 0,
      startedAt: null,
      videoEnabled: false,
    }),
}));
