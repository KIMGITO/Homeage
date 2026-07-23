import React, { forwardRef } from 'react';
import { Search } from 'lucide-react';
import { AppInput, AppInputProps } from './AppInput';

export interface AppSearchInputProps extends Omit<AppInputProps, 'type'> {}

export const AppSearchInput = forwardRef<HTMLInputElement | HTMLTextAreaElement, AppSearchInputProps>(
  ({ prefixIcon, showClearButton = true, placeholder = 'Search...', ...props }, ref) => {
    return (
      <AppInput
        ref={ref}
        type="search"
        placeholder={placeholder}
        prefixIcon={prefixIcon || <Search className="w-4 h-4 text-slate-400 dark:text-slate-500" />}
        showClearButton={showClearButton}
        {...props}
      />
    );
  }
);

AppSearchInput.displayName = 'AppSearchInput';
