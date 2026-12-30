import { FieldLabel } from '../field-label/FieldLabel';
import { useFormFieldContext } from './FormField.context';
import type { FormFieldLabelProps } from './FormField.types';

export const FormFieldLabel = ({ htmlFor, id, children, ref, ...props }: FormFieldLabelProps) => {
  const { labelFor } = useFormFieldContext();
  const target = htmlFor ?? (id ? undefined : labelFor);

  return (
    <FieldLabel
      ref={ref}
      data-slot="form-field-label"
      data-form-field-part="label"
      id={id}
      htmlFor={target}
      {...props}
    >
      {children}
      <FieldLabel.RequiredIndicator />
    </FieldLabel>
  );
};

FormFieldLabel.displayName = 'FormField.Label';
