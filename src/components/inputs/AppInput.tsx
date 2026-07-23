import React, { useState, forwardRef } from 'react';
import { Eye, EyeOff, X, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';

export type InputVariant = 'underline' | 'outlined' | 'filled';
export type InputType =
  | 'text'
  | 'email'
  | 'password'
  | 'search'
  | 'tel'
  | 'number'
  | 'currency'
  | 'otp'
  | 'multiline'
  | 'textarea'
  | 'date'
  | 'time';

export interface AppInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  variant?: InputVariant;
  type?: InputType;
  label?: React.ReactNode;
  placeholder?: string;
  required?: boolean;
  helperText?: string;
  error?: string | boolean;
  success?: boolean | string;
  disabled?: boolean;
  readOnly?: boolean;
  prefixIcon?: React.ReactNode;
  suffixIcon?: React.ReactNode;
  showPasswordToggle?: boolean;
  showCharacterCounter?: boolean;
  maxLength?: number;
  showClearButton?: boolean;
  autoFocus?: boolean;
  loading?: boolean;
  multiline?: boolean;
  rows?: number;
  onClear?: () => void;
  containerClassName?: string;
  inputClassName?: string;
  labelClassName?: string;
}

export const AppInput = forwardRef<HTMLInputElement | HTMLTextAreaElement, AppInputProps>(
  (
    {
      variant = 'outlined',
      type = 'text',
      label,
      placeholder,
      required,
      helperText,
      error,
      success,
      disabled = false,
      readOnly = false,
      prefixIcon,
      suffixIcon,
      showPasswordToggle = false,
      showCharacterCounter = false,
      maxLength,
      showClearButton = false,
      autoFocus = false,
      loading = false,
      multiline = false,
      rows = 3,
      value,
      onChange,
      onClear,
      containerClassName = '',
      inputClassName = '',
      labelClassName = '',
      className,
      id,
      name,
      ...rest
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);

    const isPassword = type === 'password';
    const effectiveType = isPassword ? (showPassword ? 'text' : 'password') : type === 'currency' ? 'text' : type;
    const isTextArea = multiline || type === 'multiline' || type === 'textarea';

    const stringValue = value !== undefined && value !== null ? String(value) : '';
    const charCount = stringValue.length;

    const hasError = Boolean(error);
    const hasSuccess = Boolean(success);

    const generatedId = id || (name ? `input-${name}` : undefined);

    const handleClear = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (onClear) {
        onClear();
      } else if (onChange) {
        const syntheticEvent = {
          target: { value: '', name: name || '' },
          currentTarget: { value: '', name: name || '' },
        } as React.ChangeEvent<HTMLInputElement>;
        onChange(syntheticEvent);
      }
    };

    // Style resolutions based on variant
    const getContainerStyles = () => {
      const baseStyles =
        'relative flex items-center w-full transition-all duration-200 ease-in-out text-slate-900 dark:text-slate-100';

      let variantStyles = '';
      if (variant === 'underline') {
        variantStyles =
          'border-b-2 border-slate-300 dark:border-slate-700 bg-transparent rounded-none px-0 py-2 focus-within:border-amber-500 dark:focus-within:border-amber-400';
        if (hasError) {
          variantStyles = 'border-b-2 border-rose-500 dark:border-rose-400 bg-transparent rounded-none px-0 py-2';
        } else if (hasSuccess) {
          variantStyles = 'border-b-2 border-emerald-500 dark:border-emerald-400 bg-transparent rounded-none px-0 py-2';
        }
      } else if (variant === 'filled') {
        variantStyles =
          'bg-slate-100 dark:bg-slate-800/80 border border-transparent rounded-xl px-3.5 py-2.5 focus-within:bg-slate-50 dark:focus-within:bg-slate-800 focus-within:border-amber-500/80 dark:focus-within:border-amber-400/80 focus-within:ring-2 focus-within:ring-amber-500/20';
        if (hasError) {
          variantStyles =
            'bg-rose-50/80 dark:bg-rose-950/30 border border-rose-500/80 dark:border-rose-500/80 rounded-xl px-3.5 py-2.5 focus-within:ring-2 focus-within:ring-rose-500/20';
        } else if (hasSuccess) {
          variantStyles =
            'bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-500/80 dark:border-emerald-500/80 rounded-xl px-3.5 py-2.5 focus-within:ring-2 focus-within:ring-emerald-500/20';
        }
      } else {
        // Outlined (default)
        variantStyles =
          'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 shadow-2xs focus-within:border-amber-500 dark:focus-within:border-amber-400 focus-within:ring-2 focus-within:ring-amber-500/20 dark:focus-within:ring-amber-400/20';
        if (hasError) {
          variantStyles =
            'bg-white dark:bg-slate-900 border border-rose-500 dark:border-rose-500 rounded-xl px-3.5 py-2.5 shadow-2xs focus-within:ring-2 focus-within:ring-rose-500/20';
        } else if (hasSuccess) {
          variantStyles =
            'bg-white dark:bg-slate-900 border border-emerald-500 dark:border-emerald-500 rounded-xl px-3.5 py-2.5 shadow-2xs focus-within:ring-2 focus-within:ring-emerald-500/20';
        }
      }

      const disabledStyles = disabled
        ? 'opacity-60 bg-slate-100 dark:bg-slate-800/50 cursor-not-allowed select-none'
        : '';

      return `${baseStyles} ${variantStyles} ${disabledStyles} ${containerClassName}`;
    };

    const getInputMode = () => {
      if (type === 'tel') return 'tel';
      if (type === 'email') return 'email';
      if (type === 'number') return 'numeric';
      if (type === 'currency') return 'decimal';
      if (type === 'otp') return 'numeric';
      if (type === 'search') return 'search';
      return undefined;
    };

    return (
      <div className={`w-full font-sans text-left ${className || ''}`}>
        {/* Label */}
        {label && (
          <label
            htmlFor={generatedId}
            className={`block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 ${
              labelClassName || ''
            }`}
          >
            {label}
            {required && <span className="text-rose-500 ml-1 font-bold">*</span>}
          </label>
        )}

        {/* Input Wrapper Container */}
        <div className={getContainerStyles()}>
          {/* Prefix Icon */}
          {prefixIcon && (
            <div className="mr-2.5 text-slate-400 dark:text-slate-500 shrink-0 flex items-center justify-center">
              {prefixIcon}
            </div>
          )}

          {/* Input / Textarea Element */}
          {isTextArea ? (
            <textarea
              ref={ref as React.Ref<HTMLTextAreaElement>}
              id={generatedId}
              name={name}
              value={value}
              onChange={onChange as any}
              placeholder={placeholder}
              disabled={disabled}
              readOnly={readOnly}
              autoFocus={autoFocus}
              rows={rows}
              maxLength={maxLength}
              className={`w-full bg-transparent text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none resize-none min-h-[70px] ${
                inputClassName || ''
              }`}
              {...(rest as any)}
            />
          ) : (
            <input
              ref={ref as React.Ref<HTMLInputElement>}
              id={generatedId}
              name={name}
              type={effectiveType === 'textarea' || effectiveType === 'multiline' ? 'text' : effectiveType}
              inputMode={getInputMode()}
              value={value}
              onChange={onChange}
              placeholder={placeholder}
              disabled={disabled}
              readOnly={readOnly}
              autoFocus={autoFocus}
              maxLength={maxLength}
              className={`w-full bg-transparent text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none min-h-[24px] ${
                inputClassName || ''
              }`}
              {...(rest as React.InputHTMLAttributes<HTMLInputElement>)}
            />
          )}

          {/* Suffix Elements */}
          <div className="ml-2 flex items-center gap-1.5 shrink-0 text-slate-400 dark:text-slate-500">
            {/* Loading Indicator */}
            {loading && <Loader2 className="w-4 h-4 text-amber-500 animate-spin" />}

            {/* Clear Button */}
            {showClearButton && stringValue.length > 0 && !disabled && !readOnly && (
              <button
                type="button"
                onClick={handleClear}
                className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                title="Clear input"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Password Toggle */}
            {(isPassword || showPasswordToggle) && (
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="p-1 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            )}

            {/* Custom Suffix Icon */}
            {suffixIcon}

            {/* Validation Icons */}
            {hasError && !suffixIcon && <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />}
            {hasSuccess && !hasError && !suffixIcon && (
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            )}
          </div>
        </div>

        {/* Footer: Helper text, Error text, Success text, Character counter */}
        <div className="mt-1 flex items-start justify-between gap-2 px-0.5 min-h-[18px]">
          <div>
            {typeof error === 'string' && error ? (
              <p className="text-[11px] font-medium text-rose-500 dark:text-rose-400 flex items-center gap-1">
                {error}
              </p>
            ) : typeof success === 'string' && success ? (
              <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                {success}
              </p>
            ) : helperText ? (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{helperText}</p>
            ) : null}
          </div>

          {showCharacterCounter && maxLength && (
            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 shrink-0 ml-auto">
              {charCount}/{maxLength}
            </span>
          )}
        </div>
      </div>
    );
  }
);

AppInput.displayName = 'AppInput';
