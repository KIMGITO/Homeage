import React, { useRef, useState, useEffect } from 'react';
import { AppInput, InputVariant } from './AppInput';

export interface AppOTPInputProps {
  length?: number;
  value?: string;
  onChange?: (otp: string) => void;
  onComplete?: (otp: string) => void;
  disabled?: boolean;
  error?: string | boolean;
  success?: boolean | string;
  label?: React.ReactNode;
  helperText?: string;
  variant?: InputVariant;
  autoFocus?: boolean;
  className?: string;
}

export const AppOTPInput: React.FC<AppOTPInputProps> = ({
  length = 6,
  value = '',
  onChange,
  onComplete,
  disabled = false,
  error,
  success,
  label,
  helperText,
  variant = 'outlined',
  autoFocus = false,
  className = '',
}) => {
  const [digits, setDigits] = useState<string[]>(() => {
    const valArray = value.split('').slice(0, length);
    return Array.from({ length }, (_, i) => valArray[i] || '');
  });

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const valArray = value.split('').slice(0, length);
    setDigits(Array.from({ length }, (_, i) => valArray[i] || ''));
  }, [value, length]);

  const updateOtp = (newDigits: string[]) => {
    setDigits(newDigits);
    const combined = newDigits.join('');
    if (onChange) onChange(combined);
    if (combined.length === length && onComplete) {
      onComplete(combined);
    }
  };

  const handleChange = (index: number, val: string) => {
    if (disabled) return;

    // Handle paste of full code
    if (val.length > 1) {
      const pasted = val.replace(/\D/g, '').slice(0, length).split('');
      const newDigits = Array.from({ length }, (_, i) => pasted[i] || digits[i] || '');
      updateOtp(newDigits);
      const nextFocus = Math.min(pasted.length, length - 1);
      inputRefs.current[nextFocus]?.focus();
      return;
    }

    const sanitized = val.replace(/\D/g, '');
    const newDigits = [...digits];
    newDigits[index] = sanitized;
    updateOtp(newDigits);

    if (sanitized && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text/plain').replace(/\D/g, '').slice(0, length);
    if (!pastedData) return;
    const pasted = pastedData.split('');
    const newDigits = Array.from({ length }, (_, i) => pasted[i] || '');
    updateOtp(newDigits);
    const nextFocus = Math.min(pasted.length, length - 1);
    inputRefs.current[nextFocus]?.focus();
  };

  return (
    <div className={`w-full text-left font-sans ${className}`}>
      {label && (
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
          {label}
        </label>
      )}

      <div className="flex items-center justify-between gap-2 max-w-sm mx-auto sm:mx-0">
        {Array.from({ length }).map((_, index) => (
          <div key={index} className="flex-1 min-w-[38px] max-w-[54px]">
            <AppInput
              ref={(el) => {
                inputRefs.current[index] = el as HTMLInputElement | null;
              }}
              variant={variant}
              type="otp"
              maxLength={1}
              value={digits[index] || ''}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e as any)}
              onPaste={handlePaste}
              disabled={disabled}
              error={Boolean(error)}
              success={Boolean(success)}
              autoFocus={autoFocus && index === 0}
              containerClassName="text-center justify-center font-mono text-base font-bold py-2.5 px-0"
              inputClassName="text-center font-mono text-lg font-bold tracking-widest"
            />
          </div>
        ))}
      </div>

      {typeof error === 'string' && error ? (
        <p className="text-[11px] font-medium text-rose-500 mt-1.5">{error}</p>
      ) : typeof success === 'string' && success ? (
        <p className="text-[11px] font-medium text-emerald-600 mt-1.5">{success}</p>
      ) : helperText ? (
        <p className="text-[11px] text-slate-500 mt-1.5">{helperText}</p>
      ) : null}
    </div>
  );
};
