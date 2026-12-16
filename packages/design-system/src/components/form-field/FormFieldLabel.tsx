import { forwardRef } from 'react';

import { FieldLabel } from '../field-label/FieldLabel';
import type { FormFieldLabelProps } from './FormField.types';
import { useFormFieldPart } from './FormFieldParts.context';

export const FormFieldLabel = forwardRef<HTMLLabelElement, FormFieldLabelProps>(
  ({ htmlFor, children, ...props }, ref) => {
    const { controlId } = useFormFieldPart('label', htmlFor ?? true);
    return (
      <FieldLabel
        ref={ref}
        data-slot="form-field-label"
        data-form-field-part="label"
        htmlFor={htmlFor ?? controlId}
        {...props}
      >
        {children}
        <FieldLabel.RequiredIndicator />
      </FieldLabel>
    );
  },
);

FormFieldLabel.displayName = 'FormField.Label';
