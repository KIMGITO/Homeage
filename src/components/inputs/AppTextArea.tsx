import React, { forwardRef } from 'react';
import { AppInput, AppInputProps } from './AppInput';

export interface AppTextAreaProps extends Omit<AppInputProps, 'type' | 'multiline'> {
  rows?: number;
}

export const AppTextArea = forwardRef<HTMLInputElement | HTMLTextAreaElement, AppTextAreaProps>(
  ({ rows = 3, showCharacterCounter = true, placeholder = 'Enter details...', ...props }, ref) => {
    return (
      <AppInput
        ref={ref}
        type="textarea"
        multiline={true}
        rows={rows}
        placeholder={placeholder}
        showCharacterCounter={showCharacterCounter}
        {...props}
      />
    );
  }
);

AppTextArea.displayName = 'AppTextArea';
