import { ToastNotification, ToastVariant } from '../types/communication';
import { nativeService } from '../../../services/nativeService';

class ToastServiceClass {
  private listeners: ((toast: ToastNotification) => void)[] = [];

  subscribe(listener: (toast: ToastNotification) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  show(
    title: string,
    message: string,
    variant: ToastVariant = 'info',
    options?: {
      actionLabel?: string;
      onAction?: () => void;
      autoDismissMs?: number;
      icon?: string;
    }
  ): ToastNotification {
    const toast: ToastNotification = {
      id: `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      title,
      message,
      variant,
      actionLabel: options?.actionLabel,
      onAction: options?.onAction,
      autoDismissMs: options?.autoDismissMs ?? 4500,
      icon: options?.icon,
    };

    // Trigger device haptics
    if (variant === 'success') nativeService.hapticNotification('success');
    else if (variant === 'error') nativeService.hapticNotification('error');
    else if (variant === 'warning') nativeService.hapticNotification('warning');
    else nativeService.hapticImpact('light');

    // Notify subscribers
    this.listeners.forEach((l) => l(toast));
    return toast;
  }

  success(title: string, message: string, actionLabel?: string, onAction?: () => void) {
    return this.show(title, message, 'success', { actionLabel, onAction });
  }

  error(title: string, message: string, actionLabel?: string, onAction?: () => void) {
    return this.show(title, message, 'error', { actionLabel, onAction });
  }

  warning(title: string, message: string, actionLabel?: string, onAction?: () => void) {
    return this.show(title, message, 'warning', { actionLabel, onAction });
  }

  info(title: string, message: string, actionLabel?: string, onAction?: () => void) {
    return this.show(title, message, 'info', { actionLabel, onAction });
  }
}

export const ToastService = new ToastServiceClass();
