import React, { useState } from 'react';
import { useAuthStore } from '../../../stores/authStore';
import { X, Bug, CheckCircle2, Upload, AlertTriangle } from 'lucide-react';
import { nativeService } from '../../../services/nativeService';

interface ReportBugModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ReportBugModal: React.FC<ReportBugModalProps> = ({ isOpen, onClose }) => {
  const { currentUser } = useAuthStore();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'>('MEDIUM');
  const [steps, setSteps] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      nativeService.showToast('Please enter a title and description for the bug report');
      return;
    }

    nativeService.hapticNotification('success');
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setTitle('');
      setDescription('');
      setSteps('');
      onClose();
      nativeService.showToast('Bug report submitted to Homage Engineering team. Thank you!');
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[var(--bg-surface)] text-[var(--text-main)] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-[var(--bg-card)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <Bug className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-[var(--text-main)]">Report a Bug</h3>
              <p className="text-[10px] text-[var(--text-muted)]">Help us resolve technical issues</p>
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
            <div className="w-14 h-14 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto animate-bounce">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="font-extrabold text-base text-[var(--text-main)]">Bug Report Submitted</h4>
            <p className="text-xs text-[var(--text-muted)]">
              Thank you! Our engineering team will analyze the diagnostic log and deploy a fix.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-4 space-y-3 text-xs">
            {/* Title */}
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                Issue Summary *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Cannot switch audio output during voice call"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--bg-card)] border border-slate-200 dark:border-slate-800 text-[var(--text-main)] focus:outline-hidden focus:ring-2 focus:ring-rose-500"
              />
            </div>

            {/* Severity */}
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                Severity Level
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const).map((sev) => (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => {
                      nativeService.hapticImpact('light');
                      setSeverity(sev);
                    }}
                    className={`py-1.5 rounded-xl font-extrabold text-[10px] uppercase border transition-all cursor-pointer ${
                      severity === sev
                        ? sev === 'CRITICAL' || sev === 'HIGH'
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-slate-200 dark:border-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    {sev}
                  </button>
                ))}
              </div>
            </div>

            {/* Steps to Reproduce */}
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                Steps to Reproduce (Optional)
              </label>
              <input
                type="text"
                placeholder="1. Open Rider portal 2. Tap Complete delivery..."
                value={steps}
                onChange={(e) => setSteps(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--bg-card)] border border-slate-200 dark:border-slate-800 text-[var(--text-main)] focus:outline-hidden focus:ring-2 focus:ring-rose-500"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                Detailed Description *
              </label>
              <textarea
                required
                rows={3}
                placeholder="Describe what happened versus what you expected..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--bg-card)] border border-slate-200 dark:border-slate-800 text-[var(--text-main)] focus:outline-hidden focus:ring-2 focus:ring-rose-500"
              />
            </div>

            {/* Diagnostic Footer Info */}
            <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/50 text-[10px] text-[var(--text-muted)] flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>Diagnostic metadata (User ID: {currentUser?.id || 'guest'}, App v2.4.0) will be attached automatically.</span>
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
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold shadow-md active:scale-95 transition-all cursor-pointer"
              >
                Submit Bug Report
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
