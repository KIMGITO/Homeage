import { CallSignalingPayload } from '../types/call';
import { useSignallingStore } from '../stores/signallingStore';
import { supabase } from '../../../services/supabaseClient';
import { RealtimeChannel } from '@supabase/supabase-js';

class SignallingService {
  private broadcastChannel: BroadcastChannel | null = null;
  private realtimeChannel: RealtimeChannel | null = null;
  private listenerCallback: ((signal: CallSignalingPayload) => void) | null = null;

  initializeSignalling(currentUserId: string): void {
    // 1. Local tab BroadcastChannel
    if (typeof BroadcastChannel !== 'undefined') {
      this.broadcastChannel = new BroadcastChannel('homage_call_signalling');
      this.broadcastChannel.onmessage = (event) => {
        const signal: CallSignalingPayload = event.data;
        if (signal && signal.receiverId === currentUserId) {
          useSignallingStore.getState().handleIncomingSignal(signal);
          this.listenerCallback?.(signal);
        }
      };
    }

    // 2. Supabase Realtime Broadcast Channel
    this.realtimeChannel = supabase.channel('call_signalling');
    this.realtimeChannel
      .on('broadcast', { event: 'signal' }, ({ payload }) => {
        const signal: CallSignalingPayload = payload;
        if (signal && signal.receiverId === currentUserId) {
          useSignallingStore.getState().handleIncomingSignal(signal);
          this.listenerCallback?.(signal);
        }
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          useSignallingStore.getState().setSignallingConnected(true, 'supabase_realtime');
        }
      });
  }

  sendSignal(signal: Omit<CallSignalingPayload, 'timestamp'>): void {
    const fullSignal: CallSignalingPayload = {
      ...signal,
      timestamp: Date.now(),
    };

    if (this.broadcastChannel) {
      this.broadcastChannel.postMessage(fullSignal);
    }

    if (this.realtimeChannel) {
      this.realtimeChannel.send({
        type: 'broadcast',
        event: 'signal',
        payload: fullSignal,
      });
    }

    // Invoke Edge Function for push alert if receiver is offline or in background
    if (signal.messageType === 'OFFER') {
      supabase.functions.invoke('notify-incoming-call', {
        body: {
          callId: signal.callId,
          callerId: signal.senderId,
          receiverId: signal.receiverId,
          callType: signal.payload?.callType || 'VOICE',
        },
      }).catch(() => {});
    }
  }

  onSignalReceived(callback: (signal: CallSignalingPayload) => void): void {
    this.listenerCallback = callback;
  }

  cleanup(): void {
    if (this.broadcastChannel) {
      this.broadcastChannel.close();
      this.broadcastChannel = null;
    }
    if (this.realtimeChannel) {
      supabase.removeChannel(this.realtimeChannel);
      this.realtimeChannel = null;
    }
    this.listenerCallback = null;
    useSignallingStore.getState().resetSignalling();
  }
}

export const signallingService = new SignallingService();
