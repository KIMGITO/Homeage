import React, { useState } from 'react';
import { UserProfile } from '../../auth/types/auth';
import { MessageAttachment } from '../types/communication';
import { useConversationStore } from '../stores/conversationStore';
import { useChatStore } from '../stores/chatStore';
import { useAuthStore } from '../../../stores/authStore';
import { useLogisticsStore } from '../../../store/useLogisticsStore';
import { AttachmentButton } from './AttachmentButton';
import { Send, X, Smile, Paperclip, Package, Sparkles } from 'lucide-react';
import { AppTextArea } from '../../../components/inputs';
import { formatReference } from '../../../utils/reference';

interface MessageComposerProps {
  recipient?: UserProfile | null;
  bulkRecipients?: UserProfile[];
  bulkLabel?: string;
  onBack: () => void;
  onMessageSent: (conversationId: string) => void;
}

const QUICK_EMOJIS = ['👍', '✅', '📦', '🛵', '📍', '🙌', '⚠️', '🚨', '🙏', '🎉'];

export const MessageComposer: React.FC<MessageComposerProps> = ({
  recipient,
  bulkRecipients = [],
  bulkLabel,
  onBack,
  onMessageSent,
}) => {
  const { currentUser, currentRole } = useAuthStore();
  const currentUserId = currentUser?.id || 'usr-guest';
  const currentUserName = currentUser?.fullName || 'User';

  const { deliveries } = useLogisticsStore();
  const { createConversation } = useConversationStore();
  const { sendMessage } = useChatStore();

  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState<MessageAttachment[]>([]);
  const [selectedDeliveryRef, setSelectedDeliveryRef] = useState<string>('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showDeliveryPicker, setShowDeliveryPicker] = useState(false);

  const isBulk = bulkRecipients.length > 0;
  const recipientTitle = isBulk
    ? bulkLabel || `${bulkRecipients.length} Selected Recipients`
    : recipient?.fullName || 'Recipient';

  const handleSend = () => {
    let finalContent = text.trim();
    if (selectedDeliveryRef) {
      finalContent = `[Ref Delivery: ${selectedDeliveryRef}]\n${finalContent}`.trim();
    }

    if (!finalContent && attachments.length === 0) return;

    if (isBulk) {
      // Create broadcast conversation or multi-member group
      const bulkConv = createConversation({
        type: 'GROUP',
        title: `📢 ${bulkLabel || 'Broadcast Announcement'}`,
        createdBy: currentUserId,
        members: [
          { userId: currentUserId, fullName: currentUserName, role: currentRole },
          ...bulkRecipients.map((r) => ({
            userId: r.id,
            fullName: r.fullName,
            role: r.role,
          })),
        ],
        relatedEntityType: 'SYSTEM',
      });

      sendMessage({
        conversationId: bulkConv.id,
        senderId: currentUserId,
        senderName: currentUserName,
        senderRole: currentRole,
        content: finalContent,
        attachments,
      });

      // Show Toast Notification
      if (typeof window !== 'undefined') {
        const toastEvent = new CustomEvent('app:toast', {
          detail: { text: `📢 Broadcast sent to ${bulkRecipients.length} recipients!` },
        });
        window.dispatchEvent(toastEvent);
      }

      onMessageSent(bulkConv.id);
    } else if (recipient) {
      // Direct message conversation
      const conv = createConversation({
        type: 'DIRECT',
        title: `${recipient.fullName} (${recipient.role})`,
        createdBy: currentUserId,
        members: [
          { userId: currentUserId, fullName: currentUserName, role: currentRole },
          { userId: recipient.id, fullName: recipient.fullName, role: recipient.role },
        ],
        relatedEntityType: recipient.role === 'RIDER' ? 'RIDER' : recipient.role === 'SHOP' ? 'SHOP' : 'SYSTEM',
        relatedEntityId: recipient.id,
      });

      sendMessage({
        conversationId: conv.id,
        senderId: currentUserId,
        senderName: currentUserName,
        senderRole: currentRole,
        content: finalContent,
        attachments,
      });

      // Show Toast Notification
      if (typeof window !== 'undefined') {
        const toastEvent = new CustomEvent('app:toast', {
          detail: { text: `💬 Message sent to ${recipient.fullName}` },
        });
        window.dispatchEvent(toastEvent);
      }

      onMessageSent(conv.id);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[var(--bg-app)] text-[var(--text-main)]">
      {/* Header */}
      <div className="p-3 bg-[var(--bg-surface)] border-b border-[var(--border-main)] flex items-center justify-between gap-2 shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase text-[var(--brand-primary)] tracking-wider">
            {isBulk ? 'Broadcast Message' : 'Direct Message'}
          </span>
          <h3 className="text-xs font-bold text-[var(--text-main)] truncate">
            To: {recipientTitle}
          </h3>
        </div>
        <button
          onClick={onBack}
          className="p-1.5 rounded-xl hover:bg-[var(--bg-card-hover)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Body */}
      <div className="flex-1 p-3.5 space-y-3 overflow-y-auto">
        {/* Recipient summary badge */}
        <div className="p-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-main)] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            <span className="font-bold text-[var(--text-main)]">{recipientTitle}</span>
          </div>
          <span className="text-[10px] font-mono text-[var(--text-muted)]">
            {isBulk ? `${bulkRecipients.length} Members` : recipient?.role}
          </span>
        </div>

        {/* Selected Delivery Reference Chip */}
        {selectedDeliveryRef && (
          <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-bold text-amber-600 dark:text-amber-400">
              <Package className="w-3.5 h-3.5" />
              <span>Reference Delivery: {selectedDeliveryRef}</span>
            </div>
            <button
              onClick={() => setSelectedDeliveryRef('')}
              className="p-1 text-slate-400 hover:text-rose-500"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Attachment Previews */}
        {attachments.length > 0 && (
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase">
              Attached Files ({attachments.length})
            </span>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {attachments.map((att) => (
                <div
                  key={att.id}
                  className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-main)] text-xs font-bold flex items-center gap-2 shrink-0"
                >
                  <Paperclip className="w-3.5 h-3.5 text-indigo-500" />
                  <span className="truncate max-w-[120px] text-[11px]">{att.fileName}</span>
                  <button
                    onClick={() => setAttachments(attachments.filter((a) => a.id !== att.id))}
                    className="p-1 text-rose-500 hover:bg-rose-500/10 rounded-md"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Delivery Reference Selector */}
        {showDeliveryPicker && (
          <div className="p-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-main)] space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Select Active Delivery Reference</span>
              <button
                onClick={() => setShowDeliveryPicker(false)}
                className="text-[var(--text-muted)] hover:text-[var(--text-main)]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="max-h-36 overflow-y-auto space-y-1">
              {deliveries.map((del) => {
                const delRef = formatReference('DLV', del.id);
                return (
                  <button
                    key={del.id}
                    onClick={() => {
                      setSelectedDeliveryRef(delRef);
                      setShowDeliveryPicker(false);
                    }}
                    className="w-full p-2 rounded-xl text-left hover:bg-[var(--bg-card-hover)] text-xs flex items-center justify-between border border-[var(--border-main)]"
                  >
                    <div>
                      <p className="font-bold text-[var(--text-main)]">{delRef} • {del.destination}</p>
                      <p className="text-[10px] text-[var(--text-muted)]">{del.shopName} → {del.customerName}</p>
                    </div>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-500 font-bold">
                      KES {del.deliveryCharge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Emojis Selector Quick Grid */}
        {showEmojiPicker && (
          <div className="p-2.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-main)]">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase">Quick Emojis</span>
              <button onClick={() => setShowEmojiPicker(false)} className="text-[10px] text-[var(--text-muted)]">
                Close
              </button>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {QUICK_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => {
                    setText((prev) => prev + emoji);
                    setShowEmojiPicker(false);
                  }}
                  className="p-1.5 hover:bg-[var(--bg-card-hover)] rounded-xl text-lg transition-transform active:scale-125"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* AppTextArea Input */}
        <AppTextArea
          rows={5}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type your message here..."
          variant="outlined"
          showCharacterCounter={true}
          maxLength={1000}
        />

        {/* Toolbar Controls */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <AttachmentButton
              onAttachmentSelected={(att) => setAttachments([...attachments, att])}
            />

            <button
              type="button"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="p-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-main)] text-[var(--text-muted)] hover:text-[var(--text-main)] active:scale-95 transition-all"
              title="Insert Emoji"
            >
              <Smile className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setShowDeliveryPicker(!showDeliveryPicker)}
              className="px-2.5 py-1.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-main)] text-[var(--text-muted)] hover:text-[var(--text-main)] text-[10px] font-bold flex items-center gap-1 active:scale-95 transition-all"
              title="Attach Delivery Reference"
            >
              <Package className="w-3.5 h-3.5 text-amber-500" />
              Delivery Ref
            </button>
          </div>
        </div>
      </div>

      {/* Footer Buttons */}
      <div className="p-3 bg-[var(--bg-surface)] border-t border-[var(--border-main)] flex items-center justify-end gap-2">
        <button
          onClick={onBack}
          className="px-4 py-2 rounded-xl border border-[var(--border-main)] bg-[var(--bg-card)] text-[var(--text-main)] text-xs font-bold hover:bg-[var(--bg-card-hover)] transition-all"
        >
          Cancel
        </button>

        <button
          onClick={handleSend}
          disabled={!text.trim() && attachments.length === 0}
          className="px-5 py-2 rounded-xl bg-[var(--brand-primary)] text-white text-xs font-extrabold disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 active:scale-95 flex items-center gap-1.5 transition-all shadow-xs"
        >
          <Send className="w-3.5 h-3.5 stroke-[2.5]" />
          Send Message
        </button>
      </div>
    </div>
  );
};
