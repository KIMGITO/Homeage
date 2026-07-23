import { useCallStore } from '../stores/callStore';
import { useIncomingCallStore } from '../stores/incomingCallStore';
import { CallParticipant, CallType } from '../types/call';
import { webRTCService } from './WebRTCService';
import { signallingService } from './SignallingService';
import { incomingCallService } from './IncomingCallService';
import { callHistoryService } from './CallHistoryService';
import { nativeService } from '../../../services/nativeService';

class CallService {
  private timerInterval: any = null;

  async initiateCall(caller: CallParticipant, receiver: CallParticipant, callType: CallType = 'VOICE'): Promise<string> {
    const callId = useCallStore.getState().initiateCall(caller, receiver, callType);
    nativeService.hapticImpact('medium');

    signallingService.sendSignal({
      callId,
      senderId: caller.userId,
      receiverId: receiver.userId,
      messageType: 'OFFER',
      payload: { caller, receiver, callType },
    });

    // Initialize local mic audio stream
    await webRTCService.initializeLocalMedia(true);

    // Auto simulated response after 3.5s if target user doesn't answer immediately (for smooth preview demonstration)
    setTimeout(() => {
      const currentStatus = useCallStore.getState().status;
      if (currentStatus === 'RINGING_OUTGOING') {
        this.acceptCall();
      }
    }, 4500);

    return callId;
  }

  handleIncomingOffer(callId: string, caller: CallParticipant, receiver: CallParticipant, callType: CallType = 'VOICE'): void {
    const currentStatus = useCallStore.getState().status;
    if (currentStatus !== 'IDLE') {
      signallingService.sendSignal({
        callId,
        senderId: receiver.userId,
        receiverId: caller.userId,
        messageType: 'BUSY',
      });
      return;
    }

    useCallStore.getState().receiveIncomingCall(callId, caller, receiver, callType);
    useIncomingCallStore.getState().setIncomingCall(callId, caller, receiver, callType);
    incomingCallService.startRingtone();
    nativeService.hapticNotification('warning');
  }

  async acceptCall(): Promise<void> {
    incomingCallService.stopRingtone();
    useIncomingCallStore.getState().clearIncomingCall();
    useCallStore.getState().acceptCall();
    nativeService.hapticNotification('success');

    const callState = useCallStore.getState();
    if (callState.caller && callState.receiver) {
      signallingService.sendSignal({
        callId: callState.currentCallId || 'active-call',
        senderId: callState.receiver.userId,
        receiverId: callState.caller.userId,
        messageType: 'ANSWER',
      });
    }

    await webRTCService.initializeLocalMedia(true);
    this.startCallTimer();
  }

  declineCall(): void {
    const callState = useCallStore.getState();
    incomingCallService.stopRingtone();
    useIncomingCallStore.getState().clearIncomingCall();

    if (callState.caller && callState.receiver && callState.currentCallId) {
      signallingService.sendSignal({
        callId: callState.currentCallId,
        senderId: callState.receiver.userId,
        receiverId: callState.caller.userId,
        messageType: 'DECLINE',
      });

      callHistoryService.recordCall(
        callState.currentCallId,
        callState.caller,
        callState.receiver,
        'DECLINED',
        0
      );
    }

    useCallStore.getState().declineCall();
    webRTCService.cleanup();
    this.stopCallTimer();
    nativeService.hapticImpact('light');
  }

  endCall(): void {
    const callState = useCallStore.getState();
    this.stopCallTimer();
    incomingCallService.stopRingtone();
    useIncomingCallStore.getState().clearIncomingCall();

    if (callState.caller && callState.receiver && callState.currentCallId) {
      signallingService.sendSignal({
        callId: callState.currentCallId,
        senderId: callState.caller.userId,
        receiverId: callState.receiver.userId,
        messageType: 'END_CALL',
      });

      const finalStatus = callState.status === 'ACTIVE' ? 'COMPLETED' : 'CANCELLED';
      callHistoryService.recordCall(
        callState.currentCallId,
        callState.caller,
        callState.receiver,
        finalStatus,
        callState.callDuration,
        callState.callType,
        callState.startedAt
      );
    }

    useCallStore.getState().endCall();
    webRTCService.cleanup();
    nativeService.hapticImpact('medium');
  }

  toggleMute(): void {
    useCallStore.getState().toggleMute();
    const isMuted = useCallStore.getState().isMuted;
    webRTCService.setMuted(isMuted);
    nativeService.hapticImpact('light');
  }

  toggleSpeaker(): void {
    useCallStore.getState().toggleSpeaker();
    const route = useCallStore.getState().audioRoute;
    webRTCService.setAudioRoute(route);
    nativeService.hapticImpact('light');
  }

  setAudioRoute(route: any): void {
    useCallStore.getState().setAudioRoute(route);
    webRTCService.setAudioRoute(route);
    nativeService.hapticImpact('light');
  }

  private startCallTimer(): void {
    this.stopCallTimer();
    this.timerInterval = setInterval(() => {
      useCallStore.getState().tickDuration();
    }, 1000);
  }

  private stopCallTimer(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }
}

export const callService = new CallService();
