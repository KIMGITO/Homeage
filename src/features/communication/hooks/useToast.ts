import { useToastStore } from '../stores/toastStore';

export function useToast() {
  const { toasts, removeToast, triggerToast } = useToastStore();

  return {
    toasts,
    removeToast,
    showToast: triggerToast,
    success: (title: string, message: string, actionLabel?: string, onAction?: () => void) =>
      triggerToast(title, message, 'success', { actionLabel, onAction }),
    error: (title: string, message: string, actionLabel?: string, onAction?: () => void) =>
      triggerToast(title, message, 'error', { actionLabel, onAction }),
    warning: (title: string, message: string, actionLabel?: string, onAction?: () => void) =>
      triggerToast(title, message, 'warning', { actionLabel, onAction }),
    info: (title: string, message: string, actionLabel?: string, onAction?: () => void) =>
      triggerToast(title, message, 'info', { actionLabel, onAction }),
  };
}
