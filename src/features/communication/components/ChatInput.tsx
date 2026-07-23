import React, { useState } from 'react';
import { Send, X } from 'lucide-react';
import { AttachmentButton } from './AttachmentButton';
import { Message, MessageAttachment } from '../types/communication';
import { AppInput } from '../../../components/inputs';

interface ChatInputProps {
  replyingTo: Message | null;
  onCancelReply: () => void;
  onSendMessage: (content: string, attachments?: MessageAttachment[]) => void;
  onTypingStart?: () => void;
  onTypingStop?: () => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  replyingTo,
  onCancelReply,
  onSendMessage,
  onTypingStart,
  onTypingStop,
}) => {
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState<MessageAttachment[]>([]);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setText(e.target.value);
    if (e.target.value.trim().length > 0) {
      if (onTypingStart) onTypingStart();
    } else {
      if (onTypingStop) onTypingStop();
    }
  };

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!text.trim() && attachments.length === 0) return;

    onSendMessage(text.trim(), attachments);
    setText('');
    setAttachments([]);
    if (onTypingStop) onTypingStop();
  };

  return (
    <div className="p-2.5 bg-[var(--bg-surface)] border-t border-[var(--border-main)]">
      {/* Replying Banner */}
      {replyingTo && (
        <div className="flex items-center justify-between p-2 mb-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 text-xs">
          <div className="min-w-0 pr-2">
            <p className="font-bold text-indigo-600 dark:text-indigo-400">Replying to {replyingTo.senderName}</p>
            <p className="text-[11px] text-[var(--text-muted)] truncate">{replyingTo.content}</p>
          </div>
          <button
            type="button"
            onClick={onCancelReply}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Attachment Previews */}
      {attachments.length > 0 && (
        <div className="flex items-center gap-2 mb-2 overflow-x-auto pb-1">
          {attachments.map((att) => (
            <div
              key={att.id}
              className="relative p-1.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-main)] text-[10px] font-bold flex items-center gap-1.5 shrink-0"
            >
              <span className="truncate max-w-[120px]">{att.fileName}</span>
              <button
                onClick={() => setAttachments(attachments.filter((a) => a.id !== att.id))}
                className="p-0.5 text-rose-500 hover:bg-rose-500/10 rounded"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input Box Form */}
      <form onSubmit={handleSend} className="flex items-center gap-2">
        <AttachmentButton onAttachmentSelected={(att) => setAttachments([...attachments, att])} />

        <div className="flex-1">
          <AppInput
            type="text"
            value={text}
            onChange={handleTextChange}
            placeholder="Type a message..."
            variant="filled"
            containerClassName="py-1.5"
          />
        </div>

        <button
          type="submit"
          disabled={!text.trim() && attachments.length === 0}
          className="p-2.5 rounded-2xl bg-[var(--brand-primary)] text-white disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 active:scale-95 transition-all shadow-xs"
        >
          <Send className="w-4 h-4 stroke-[2.5]" />
        </button>
      </form>
    </div>
  );
};
