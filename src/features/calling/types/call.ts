import { Role } from '../../../types';

export type CallStatus =
  | 'IDLE'
  | 'RINGING_OUTGOING'
  | 'RINGING_INCOMING'
  | 'CONNECTING'
  | 'ACTIVE'
  | 'ENDED'
  | 'MISSED'
  | 'DECLINED'
  | 'BUSY'
  | 'FAILED';

export type CallType = 'VOICE' | 'VIDEO';

export type AudioRoute = 'RECEIVER' | 'SPEAKER' | 'BLUETOOTH' | 'HEADSET';

export type CallHistoryStatus = 'COMPLETED' | 'MISSED' | 'DECLINED' | 'CANCELLED' | 'FAILED';

export interface CallParticipant {
  userId: string;
  fullName: string;
  homageId: string;
  role: Role;
  avatarUrl?: string;
  phone?: string;
  isMuted?: boolean;
}

export interface CallHistoryItem {
  id: string;
  callId: string;
  caller: CallParticipant;
  receiver: CallParticipant;
  callType: CallType;
  status: CallHistoryStatus;
  startedAt: string | null;
  endedAt: string | null;
  durationSeconds: number;
  createdAt: string;
}

export interface CallSignalingPayload {
  callId: string;
  senderId: string;
  receiverId: string;
  messageType: 'OFFER' | 'ANSWER' | 'ICE_CANDIDATE' | 'DECLINE' | 'BUSY' | 'END_CALL' | 'MUTE_TOGGLE';
  payload?: any;
  timestamp: number;
}
