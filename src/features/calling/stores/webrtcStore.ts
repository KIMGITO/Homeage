import { create } from 'zustand';

export type WebRTCConnectionState = 'new' | 'connecting' | 'connected' | 'disconnected' | 'failed' | 'closed';

interface WebRTCState {
  connectionState: WebRTCConnectionState;
  hasLocalAudioStream: boolean;
  hasRemoteAudioStream: boolean;
  localVolume: number;
  remoteVolume: number;
  iceCandidatesCount: number;
  peerConnectionError: string | null;

  setConnectionState: (state: WebRTCConnectionState) => void;
  setHasLocalAudioStream: (hasStream: boolean) => void;
  setHasRemoteAudioStream: (hasStream: boolean) => void;
  setVolumes: (local: number, remote: number) => void;
  incrementIceCandidates: () => void;
  setError: (err: string | null) => void;
  resetWebRTC: () => void;
}

export const useWebRTCStore = create<WebRTCState>((set) => ({
  connectionState: 'new',
  hasLocalAudioStream: false,
  hasRemoteAudioStream: false,
  localVolume: 0,
  remoteVolume: 0,
  iceCandidatesCount: 0,
  peerConnectionError: null,

  setConnectionState: (connectionState) => set({ connectionState }),
  setHasLocalAudioStream: (hasLocalAudioStream) => set({ hasLocalAudioStream }),
  setHasRemoteAudioStream: (hasRemoteAudioStream) => set({ hasRemoteAudioStream }),
  setVolumes: (localVolume, remoteVolume) => set({ localVolume, remoteVolume }),
  incrementIceCandidates: () => set((s) => ({ iceCandidatesCount: s.iceCandidatesCount + 1 })),
  setError: (peerConnectionError) => set({ peerConnectionError }),
  resetWebRTC: () =>
    set({
      connectionState: 'new',
      hasLocalAudioStream: false,
      hasRemoteAudioStream: false,
      localVolume: 0,
      remoteVolume: 0,
      iceCandidatesCount: 0,
      peerConnectionError: null,
    }),
}));
