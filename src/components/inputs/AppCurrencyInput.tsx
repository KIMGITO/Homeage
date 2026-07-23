import React, { forwardRef } from 'react';
import { DollarSign } from 'lucide-react';
import { AppInput, AppInputProps } from './AppInput';

export interface AppCurrencyInputProps extends Omit<AppInputProps, 'type'> {
  currencySymbol?: string;
}

export const AppCurrencyInput = forwardRef<HTMLInputElement | HTMLTextAreaElement, AppCurrencyInputProps>(
  ({ prefixIcon, currencySymbol = 'KES', placeholder = '0.00', ...props }, ref) => {
    return (
      <AppInput
        ref={ref}
        type="currency"
        placeholder={placeholder}
        prefixIcon={
          prefixIcon || (
            <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">
              {currencySymbol}
            </span>
          )
        }
        {...props}
      />
    );
  }
);

AppCurrencyInput.displayName = 'AppCurrencyInput';
