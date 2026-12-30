import { useComposedRefs } from '@radix-ui/react-compose-refs';
import type React from 'react';
import { cn } from 'src/lib/utils';

import { useFormFieldControl, useFormFieldControlId } from '../form-field/FormField.context';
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
  const id = useFormFieldControlId('id' in ownProps ? ownProps.id : inputProps?.id);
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
      {...inputProps}
      {...ownProps}
      {...fieldAria}
      id={id}
      disabled={disabled}
      readOnly={inputProps?.readOnly}
      value={currentValue}
      onChange={handleInputChange}
      className={cn(textInputInputVariants({ size }), className)}
    />
  );
};

TextInputInput.displayName = 'TextInput.Input';
