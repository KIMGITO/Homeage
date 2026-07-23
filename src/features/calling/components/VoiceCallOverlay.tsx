import React from 'react';
import { useCallStore } from '../stores/callStore';
import { ActiveCallView } from './ActiveCallView';
import { IncomingCallModal } from './IncomingCallModal';
import { OutgoingCallView } from './OutgoingCallView';
import { MinimizedCallBar } from './MinimizedCallBar';
import { CallHistorySheet } from './CallHistorySheet';

export const VoiceCallOverlay: React.FC = () => {
  const { status, isMinimized } = useCallStore();

  return (
    <>
      {/* Minimized Call Floating Bar */}
      {isMinimized && <MinimizedCallBar />}

      {/* Full Screen Call Views when not minimized */}
      {!isMinimized && (
        <>
          {status === 'ACTIVE' && <ActiveCallView />}
          {status === 'RINGING_INCOMING' && <IncomingCallModal />}
          {status === 'RINGING_OUTGOING' && <OutgoingCallView />}
        </>
      )}

      {/* Call History Modal Drawer */}
      <CallHistorySheet />
    </>
  );
};
