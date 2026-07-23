import React, { useState } from 'react';
import { useAuthStore } from '../../../stores/authStore';
import { AppSelect } from '../../../components/common/AppSelect';
import { X, Sparkles, CheckCircle2 } from 'lucide-react';
import { nativeService } from '../../../services/nativeService';

interface SuggestFeatureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SuggestFeatureModal: React.FC<SuggestFeatureModalProps> = ({ isOpen, onClose }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General UI & Workflow');
  const [description, setDescription] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      nativeService.showToast('Please enter a feature title and description');
      return;
    }

    nativeService.hapticNotification('success');
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setTitle('');
      setDescription('');
      onClose();
      nativeService.showToast('Feature suggestion submitted! Thank you for helping build Homage Logistics.');
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[var(--bg-surface)] text-[var(--text-main)] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-[var(--bg-card)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-[var(--text-main)]">Suggest a Feature</h3>
              <p className="text-[10px] text-[var(--text-muted)]">Share your ideas with Homage Product Team</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-[var(--text-muted)] flex items-center justify-center hover:bg-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isSubmitted ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-purple-500/15 text-purple-500 flex items-center justify-center mx-auto animate-bounce">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="font-extrabold text-base text-[var(--text-main)]">Suggestion Received!</h4>
            <p className="text-xs text-[var(--text-muted)]">
              Your feature suggestion has been logged for our roadmap review.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-4 space-y-3 text-xs">
            {/* Title */}
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                Feature Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Multi-parcel batch pickup assignment"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--bg-card)] border border-slate-200 dark:border-slate-800 text-[var(--text-main)] focus:outline-hidden focus:ring-2 focus:ring-purple-500"
              />
            </div>

            {/* Category */}
            <div>
              <AppSelect
                label="Category"
                options={[
                  { value: 'General UI & Workflow', label: 'General UI & Workflow' },
                  { value: 'Rider Operations & Wallet', label: 'Rider Operations & Wallet' },
                  { value: 'Shop Courier Tools', label: 'Shop Courier Tools' },
                  { value: 'Dispatcher Hub & Analytics', label: 'Dispatcher Hub & Analytics' },
                  { value: 'Messaging & Voice Calling', label: 'Messaging & Voice Calling' },
                  { value: 'Location & Map Tariffs', label: 'Location & Map Tariffs' },
                ]}
                value={category}
                onChange={(val) => setCategory(String(val))}
                isSearchable={false}
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                How would this help your daily workflow? *
              </label>
              <textarea
                required
                rows={3}
                placeholder="Explain the problem this solves or how it improves efficiency..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--bg-card)] border border-slate-200 dark:border-slate-800 text-[var(--text-main)] focus:outline-hidden focus:ring-2 focus:ring-purple-500"
              />
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-[var(--text-main)] font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-extrabold shadow-md active:scale-95 transition-all cursor-pointer"
              >
                Submit Idea
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
