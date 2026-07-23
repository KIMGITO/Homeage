import { create } from 'zustand';
import { ToastNotification, ToastVariant } from '../types/communication';
import { ToastService } from '../services/ToastService';

interface ToastState {
  toasts: ToastNotification[];
  addToast: (toast: ToastNotification) => void;
  removeToast: (id: string) => void;
  triggerToast: (
    title: string,
    message: string,
    variant?: ToastVariant,
    options?: { actionLabel?: string; onAction?: () => void; autoDismissMs?: number }
  ) => void;
}

export const useToastStore = create<ToastState>((set) => {
  // Subscribe to ToastService
  ToastService.subscribe((toast) => {
    set((state) => ({ toasts: [toast, ...state.toasts].slice(0, 5) })); // max 5 queued toasts
  });

  return {
    toasts: [],
    addToast: (toast) => set((state) => ({ toasts: [toast, ...state.toasts].slice(0, 5) })),
    removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
    triggerToast: (title, message, variant = 'info', options) => {
      ToastService.show(title, message, variant, options);
    },
  };
});
