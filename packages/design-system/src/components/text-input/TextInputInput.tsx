import { useComposedRefs } from '@radix-ui/react-compose-refs';
import type React from 'react';
import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';

import { useFormFieldControl } from '../form-field/FormField.context';
import { useTextInputContext } from './TextInput.context';
import type { TextInputInputProps } from './TextInput.types';
import { textInputInputVariants } from './TextInput.variants';

export const TextInputInput = ({ ref, className, onChange, ...ownProps }: TextInputInputProps) => {
  const {
    inputRef,
    forwardedInputRef,
    inputProps,
    variant,
    disabled,
    size,
    currentValue,
    handleChange,
  } = useTextInputContext();
  const composedRef = useComposedRefs(inputRef, forwardedInputRef, ref);
  const fieldAria = useFormFieldControl({
    'aria-describedby': ownProps['aria-describedby'] ?? inputProps?.['aria-describedby'],
    'aria-invalid':
      ownProps['aria-invalid'] ??
      inputProps?.['aria-invalid'] ??
      (variant === 'danger' || undefined),
  });

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(event);
    handleChange(event);
  };

  return (
    <input
      ref={composedRef}
      data-slot="text-input-input"
      type="text"
      aria-invalid={variant === 'danger' || undefined}
      data-disabled={disabled}
      {...omitUndefined(inputProps ?? {})}
      {...omitUndefined(ownProps)}
      {...fieldAria}
      disabled={disabled}
      readOnly={inputProps?.readOnly}
      value={currentValue}
      onChange={handleInputChange}
      className={cn(textInputInputVariants({ size }), className)}
    />
  );
};

TextInputInput.displayName = 'TextInput.Input';
