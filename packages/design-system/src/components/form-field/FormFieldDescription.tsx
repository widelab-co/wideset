import { forwardRef } from 'react';

import { HelperText } from '../helper-text/HelperText';
import { useFormFieldContext } from './FormField.context';
import type { FormFieldDescriptionProps } from './FormField.types';

export const FormFieldDescription = forwardRef<HTMLSpanElement, FormFieldDescriptionProps>(
  ({ children, ...props }, ref) => {
    const { invalid, descriptionId } = useFormFieldContext();
    const present = children != null && typeof children !== 'boolean' && children !== '';

    if (!present || invalid) return null;

    return (
      <HelperText
        ref={ref}
        data-slot="form-field-description"
        data-form-field-part="message"
        id={descriptionId}
        state="default"
        {...props}
      >
        {children}
      </HelperText>
    );
  },
);

FormFieldDescription.displayName = 'FormField.Description';
