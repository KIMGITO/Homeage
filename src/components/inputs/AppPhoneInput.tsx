import React, { forwardRef } from 'react';
import { Phone } from 'lucide-react';
import { AppInput, AppInputProps } from './AppInput';

export interface AppPhoneInputProps extends Omit<AppInputProps, 'type'> {
  countryCode?: string;
}

export const AppPhoneInput = forwardRef<HTMLInputElement | HTMLTextAreaElement, AppPhoneInputProps>(
  ({ prefixIcon, countryCode = '+254', placeholder = '712 345 678', ...props }, ref) => {
    return (
      <AppInput
        ref={ref}
        type="tel"
        placeholder={placeholder}
        prefixIcon={
          prefixIcon || (
            <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
              <Phone className="w-4 h-4 text-slate-400 shrink-0" />
              {countryCode && <span>{countryCode}</span>}
            </div>
          )
        }
        {...props}
      />
    );
  }
);

AppPhoneInput.displayName = 'AppPhoneInput';
