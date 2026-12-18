import { forwardRef } from 'react';

import { FieldLabelAside } from '../field-label/FieldLabelAside';
import type { FormFieldAsideProps } from './FormField.types';

export const FormFieldAside = forwardRef<HTMLDivElement, FormFieldAsideProps>((props, ref) => (
  <FieldLabelAside ref={ref} data-slot="form-field-aside" data-form-field-part="aside" {...props} />
));

FormFieldAside.displayName = 'FormField.Aside';
