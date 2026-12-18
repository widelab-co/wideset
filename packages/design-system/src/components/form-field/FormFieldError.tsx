import { forwardRef, useId } from 'react';

import { HelperText } from '../helper-text/HelperText';
import type { FormFieldErrorProps } from './FormField.types';
import { useFormFieldPart } from './FormFieldParts.context';

export const FormFieldError = forwardRef<HTMLSpanElement, FormFieldErrorProps>(
  ({ id: explicitId, children, ...props }, ref) => {
    const generatedId = useId();
    const id = explicitId ?? generatedId;
    const present = children != null && typeof children !== 'boolean' && children !== '';
    useFormFieldPart('error', present ? id : undefined);

    if (!present) return null;

    return (
      <HelperText
        ref={ref}
        data-slot="form-field-error"
        data-form-field-part="message"
        id={id}
        state="error"
        showIcon
        {...props}
      >
        {children}
      </HelperText>
    );
  },
);

FormFieldError.displayName = 'FormField.Error';
