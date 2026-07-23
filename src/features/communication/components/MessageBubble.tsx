import React from 'react';
import { Message } from '../types/communication';
import { Check, CheckCheck, Clock, FileText, Image as ImageIcon, Reply, Trash2, Edit3 } from 'lucide-react';
import { AppSwipeable } from '../../../components/common/AppSwipeable';

interface MessageBubbleProps {
  message: Message;
  isCurrentUser: boolean;
  onReply?: (msg: Message) => void;
  onEdit?: (msg: Message) => void;
  onDelete?: (msg: Message) => void;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isCurrentUser,
  onReply,
  onEdit,
  onDelete,
}) => {
  const isDeleted = message.isDeleted;

  const renderStatus = () => {
    if (!isCurrentUser) return null;
    switch (message.status) {
      case 'SENDING':
        return <Clock className="w-3 h-3 text-slate-400 animate-spin" />;
      case 'SENT':
        return <Check className="w-3 h-3 text-slate-400" />;
      case 'DELIVERED':
        return <CheckCheck className="w-3 h-3 text-slate-400" />;
      case 'READ':
        return <CheckCheck className="w-3 h-3 text-emerald-400" />;
      default:
        return null;
    }
  };

  const formattedTime = new Date(message.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <AppSwipeable
      onDelete={onDelete ? () => onDelete(message) : undefined}
      disabled={isDeleted}
      className="my-1"
    >
      <div className={`flex flex-col ${isCurrentUser ? 'items-end' : 'items-start'} p-1 group`}>
        {/* Sender Name for incoming group messages */}
        {!isCurrentUser && (
          <span className="text-[10px] font-bold text-[var(--text-muted)] mb-1 px-1">
            {message.senderName} ({message.senderRole})
          </span>
        )}

        <div
          className={`relative max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed shadow-xs transition-all ${
            isCurrentUser
              ? 'bg-[var(--brand-primary)] text-white rounded-br-xs'
              : 'bg-[var(--bg-card)] border border-[var(--border-main)] text-[var(--text-main)] rounded-bl-xs'
          }`}
        >
          {/* Reply Preview */}
          {message.replyToPreview && (
            <div
              className={`p-2 rounded-lg mb-2 text-[10px] border-l-2 ${
                isCurrentUser
                  ? 'bg-black/20 border-white/60 text-white/90'
                  : 'bg-slate-100 dark:bg-slate-800 border-indigo-500 text-[var(--text-muted)]'
              }`}
            >
              <p className="font-semibold">{message.replyToPreview}</p>
            </div>
          )}

          {/* Attachments */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="space-y-1.5 mb-2">
              {message.attachments.map((att) => (
                <div key={att.id}>
                  {att.fileType === 'IMAGE' ? (
                    <img
                      src={att.fileUrl}
                      alt={att.fileName}
                      className="max-w-full rounded-xl object-cover max-h-48 border border-black/10"
                    />
                  ) : (
                    <a
                      href={att.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex items-center gap-2 p-2 rounded-xl text-[11px] font-bold underline ${
                        isCurrentUser ? 'bg-black/20 text-white' : 'bg-slate-100 dark:bg-slate-800'
                      }`}
                    >
                      <FileText className="w-4 h-4 shrink-0" />
                      <span className="truncate">{att.fileName}</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Text Content */}
          <p className={isDeleted ? 'italic opacity-60' : ''}>{message.content}</p>

          {/* Meta Bar */}
          <div className="flex items-center justify-end gap-1.5 mt-1.5 opacity-80 text-[9px] font-mono">
            {message.isEdited && <span>(edited)</span>}
            <span>{formattedTime}</span>
            {renderStatus()}
          </div>

          {/* Quick Action Buttons for Hover/Desktop */}
          {!isDeleted && (
            <div
              className={`absolute top-1 ${
                isCurrentUser ? '-left-16' : '-right-16'
              } opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity`}
            >
              {onReply && (
                <button
                  onClick={() => onReply(message)}
                  className="p-1 rounded bg-[var(--bg-surface)] border border-[var(--border-main)] text-[var(--text-muted)] hover:text-[var(--brand-primary)] shadow-xs"
                  title="Reply"
                >
                  <Reply className="w-3.5 h-3.5" />
                </button>
              )}
              {onDelete && (
                <button
                  onClick={() => onDelete(message)}
                  className="p-1 rounded bg-[var(--bg-surface)] border border-[var(--border-main)] text-rose-500 hover:bg-rose-500/10 shadow-xs"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </AppSwipeable>
  );
};
