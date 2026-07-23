import React from 'react';
import { motion } from 'motion/react';
import { Phone, PhoneMissed, PhoneIncoming, PhoneOutgoing, MessageSquare, X, Clock, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { useCallHistoryStore } from '../stores/callHistoryStore';
import { useAuthStore } from '../../../stores/authStore';
import { callService } from '../services/CallService';
import { AppSearchInput } from '../../../components/inputs';
import { AppSwipeable } from '../../../components/common/AppSwipeable';

export const CallHistorySheet: React.FC = () => {
  const { logs, filterStatus, searchQuery, isHistoryOpen, setFilterStatus, setSearchQuery, setHistoryOpen, deleteCallLog, archiveCallLog } = useCallHistoryStore();
  const { currentUser, users } = useAuthStore();

  if (!isHistoryOpen) return null;

  const currentUserId = currentUser?.id || 'dsp-1';

  const formatDuration = (secs: number) => {
    if (!secs) return '0s';
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    if (mins === 0) return `${remainingSecs}s`;
    return `${mins}m ${remainingSecs}s`;
  };

  const formatDate = (isoStr: string) => {
    try {
      const d = new Date(isoStr);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'Today';
    }
  };

  const filteredLogs = logs.filter((log) => {
    if (filterStatus === 'MISSED' && log.status !== 'MISSED') return false;
    if (filterStatus === 'COMPLETED' && log.status !== 'COMPLETED') return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const otherUser = log.caller.userId === currentUserId ? log.receiver : log.caller;
      return (
        otherUser.fullName.toLowerCase().includes(q) ||
        otherUser.homageId.toLowerCase().includes(q) ||
        (otherUser.phone && otherUser.phone.includes(q))
      );
    }
    return true;
  });

  const handleCallback = (log: any) => {
    const isOutgoing = log.caller.userId === currentUserId;
    const targetUser = isOutgoing ? log.receiver : log.caller;

    const fullUser = users.find((u) => u.id === targetUser.userId) || targetUser;

    const callerParticipant = {
      userId: currentUser?.id || 'dsp-1',
      fullName: currentUser?.fullName || 'User',
      homageId: currentUser?.homageId || 'DIS-000001',
      role: currentUser?.role || 'DISPATCHER',
      phone: currentUser?.phone,
    };

    const receiverParticipant = {
      userId: fullUser.id,
      fullName: fullUser.fullName,
      homageId: fullUser.homageId,
      role: fullUser.role,
      phone: fullUser.phone,
    };

    setHistoryOpen(false);
    callService.initiateCall(callerParticipant, receiverParticipant, 'VOICE');
  };

  const handleSendMessage = (log: any) => {
    const isOutgoing = log.caller.userId === currentUserId;
    const targetUser = isOutgoing ? log.receiver : log.caller;

    const fullUser = users.find((u) => u.id === targetUser.userId);
    if (fullUser) {
      setHistoryOpen(false);
      if (typeof window !== 'undefined') {
        const event = new CustomEvent('app:open_direct_chat', { detail: { userId: fullUser.id } });
        window.dispatchEvent(event);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-md p-0 sm:p-4">
      <motion.div
        initial={{ y: 300, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 300, opacity: 0 }}
        className="w-full max-w-xl h-[85vh] sm:h-[650px] bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-3xl flex flex-col text-white shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/80 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-100">Voice Call Logs</h3>
              <p className="text-xs text-slate-400">Recent call records & history</p>
            </div>
          </div>
          <button
            onClick={() => setHistoryOpen(false)}
            className="p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filters */}
        <div className="p-4 space-y-3 bg-slate-900/50 border-b border-slate-800/80">
          <AppSearchInput
            placeholder="Search calls by name, phone or CAL-..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onClear={() => setSearchQuery('')}
            variant="filled"
          />

          <div className="flex items-center gap-2">
            {(['ALL', 'MISSED', 'COMPLETED'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  filterStatus === st
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {st === 'ALL' ? 'All Calls' : st === 'MISSED' ? 'Missed Calls' : 'Completed'}
              </button>
            ))}
          </div>
        </div>

        {/* Call Logs List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {filteredLogs.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">
              <PhoneMissed className="w-10 h-10 mx-auto mb-2 opacity-40 text-slate-400" />
              <p>No voice call records found</p>
            </div>
          ) : (
            filteredLogs.map((log) => {
              const isOutgoing = log.caller.userId === currentUserId;
              const otherUser = isOutgoing ? log.receiver : log.caller;
              const isMissed = log.status === 'MISSED';

              return (
                <AppSwipeable
                  key={log.id}
                  onDelete={() => deleteCallLog(log.id)}
                  onArchive={() => archiveCallLog(log.id)}
                >
                  <div className="bg-slate-800/50 border border-slate-800 hover:border-slate-700 p-3.5 rounded-2xl flex items-center justify-between transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-sm shrink-0 shadow-md ${
                          isMissed ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-blue-600/20 text-blue-300 border border-blue-500/30'
                        }`}
                      >
                        {otherUser.fullName.charAt(0)}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-slate-100 truncate">{otherUser.fullName}</span>
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-blue-400 border border-slate-700 text-[10px] font-mono">
                            {otherUser.homageId}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-400">
                          {isOutgoing ? (
                            <span className="flex items-center gap-1 text-slate-400">
                              <ArrowUpRight className="w-3.5 h-3.5 text-blue-400" /> Outgoing
                            </span>
                          ) : (
                            <span className={`flex items-center gap-1 ${isMissed ? 'text-red-400 font-medium' : 'text-emerald-400'}`}>
                              <ArrowDownLeft className="w-3.5 h-3.5" /> {isMissed ? 'Missed' : 'Incoming'}
                            </span>
                          )}
                          <span>•</span>
                          <span>{formatDate(log.createdAt)}</span>
                          {!isMissed && (
                            <>
                              <span>•</span>
                              <span className="font-mono">{formatDuration(log.durationSeconds)}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleSendMessage(log)}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                        title="Send Message"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleCallback(log)}
                        className="p-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white transition-colors shadow-md shadow-blue-600/30"
                        title="Voice Call Back"
                      >
                        <Phone className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </AppSwipeable>
              );
            })
          )}
        </div>
      </motion.div>
    </div>
  );
};
