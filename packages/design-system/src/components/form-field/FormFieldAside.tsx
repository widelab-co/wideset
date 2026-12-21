import { FieldLabelAside } from '../field-label/FieldLabelAside';
import type { FormFieldAsideProps } from './FormField.types';

export const FormFieldAside = ({ ref, ...props }: FormFieldAsideProps) => (
  <FieldLabelAside ref={ref} data-slot="form-field-aside" data-form-field-part="aside" {...props} />
);

FormFieldAside.displayName = 'FormField.Aside';
