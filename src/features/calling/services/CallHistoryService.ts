import { CallParticipant, CallType, CallHistoryStatus, CallHistoryItem } from '../types/call';
import { useCallHistoryStore } from '../stores/callHistoryStore';

class CallHistoryService {
  recordCall(
    callId: string,
    caller: CallParticipant,
    receiver: CallParticipant,
    status: CallHistoryStatus,
    durationSeconds: number,
    callType: CallType = 'VOICE',
    startedAt: string | null = null,
    endedAt: string | null = null
  ): CallHistoryItem {
    const log: CallHistoryItem = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      callId,
      caller,
      receiver,
      callType,
      status,
      startedAt,
      endedAt: endedAt || new Date().toISOString(),
      durationSeconds,
      createdAt: new Date().toISOString(),
    };

    useCallHistoryStore.getState().addCallLog(log);
    return log;
  }
}

export const callHistoryService = new CallHistoryService();
