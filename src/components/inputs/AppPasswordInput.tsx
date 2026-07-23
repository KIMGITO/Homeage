import React, { forwardRef } from 'react';
import { Lock } from 'lucide-react';
import { AppInput, AppInputProps } from './AppInput';

export interface AppPasswordInputProps extends Omit<AppInputProps, 'type' | 'showPasswordToggle'> {}

export const AppPasswordInput = forwardRef<HTMLInputElement | HTMLTextAreaElement, AppPasswordInputProps>(
  ({ prefixIcon, placeholder = '••••••••', ...props }, ref) => {
    return (
      <AppInput
        ref={ref}
        type="password"
        showPasswordToggle={true}
        placeholder={placeholder}
        prefixIcon={prefixIcon || <Lock className="w-4 h-4 text-slate-400 dark:text-slate-500" />}
        {...props}
      />
    );
  }
);

AppPasswordInput.displayName = 'AppPasswordInput';
