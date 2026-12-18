import { forwardRef, useId } from 'react';

import { HelperText } from '../helper-text/HelperText';
import type { FormFieldDescriptionProps } from './FormField.types';
import { useFormFieldPart } from './FormFieldParts.context';

export const FormFieldDescription = forwardRef<HTMLSpanElement, FormFieldDescriptionProps>(
  ({ id: explicitId, children, ...props }, ref) => {
    const generatedId = useId();
    const id = explicitId ?? generatedId;
    const present = children != null && typeof children !== 'boolean' && children !== '';
    const { hasError } = useFormFieldPart('description', present ? id : undefined);

    if (!present || hasError) return null;

    return (
      <HelperText
        ref={ref}
        data-slot="form-field-description"
        data-form-field-part="message"
        id={id}
        state="default"

        {...props}
      >
        {children}
      </HelperText>
    );
  },
);

FormFieldDescription.displayName = 'FormField.Description';
