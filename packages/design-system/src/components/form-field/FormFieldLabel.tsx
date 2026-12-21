import { FieldLabel } from '../field-label/FieldLabel';
import { useFormFieldContext } from './FormField.context';
import type { FormFieldLabelProps } from './FormField.types';

export const FormFieldLabel = ({ htmlFor, children, ref, ...props }: FormFieldLabelProps) => {
  const { labelFor } = useFormFieldContext();
  return (
    <FieldLabel
      ref={ref}
      data-slot="form-field-label"
      data-form-field-part="label"
      htmlFor={htmlFor ?? labelFor}
      {...props}
    >
      {children}
      <FieldLabel.RequiredIndicator />
    </FieldLabel>
  );
};

FormFieldLabel.displayName = 'FormField.Label';
