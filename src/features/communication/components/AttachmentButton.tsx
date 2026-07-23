import React, { useRef } from 'react';
import { Paperclip, Image as ImageIcon, FileText } from 'lucide-react';
import { MessageAttachment } from '../types/communication';

interface AttachmentButtonProps {
  onAttachmentSelected: (attachment: MessageAttachment) => void;
}

export const AttachmentButton: React.FC<AttachmentButtonProps> = ({ onAttachmentSelected }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isImage = file.type.startsWith('image/');
    const isPdf = file.type === 'application/pdf';

    const attachment: MessageAttachment = {
      id: `att-${Date.now()}`,
      fileName: file.name,
      fileUrl: URL.createObjectURL(file),
      fileType: isImage ? 'IMAGE' : isPdf ? 'PDF' : 'DOCUMENT',
      fileSize: file.size,
      mimeType: file.type,
    };

    onAttachmentSelected(attachment);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*,application/pdf,.doc,.docx,.txt"
        className="hidden"
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="p-2.5 rounded-full text-[var(--text-muted)] hover:text-[var(--brand-primary)] hover:bg-[var(--bg-card-hover)] transition-colors active:scale-95 shrink-0"
        title="Attach image or document"
      >
        <Paperclip className="w-5 h-5 stroke-[2]" />
      </button>
    </>
  );
};
