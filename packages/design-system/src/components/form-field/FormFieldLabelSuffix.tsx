import { forwardRef } from 'react';

import { FieldLabelSuffix } from '../field-label/FieldLabelSuffix';
import type { FormFieldLabelSuffixProps } from './FormField.types';

export const FormFieldLabelSuffix = forwardRef<HTMLSpanElement, FormFieldLabelSuffixProps>(
  (props, ref) => (
    <FieldLabelSuffix
      ref={ref}
      data-slot="form-field-label-suffix"

      {...props}
    />
  ),
);

FormFieldLabelSuffix.displayName = 'FormField.LabelSuffix';
