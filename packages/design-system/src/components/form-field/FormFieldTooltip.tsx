import { forwardRef } from 'react';

import { FieldLabelTooltip } from '../field-label/FieldLabelTooltip';
import type { FormFieldTooltipProps } from './FormField.types';

export const FormFieldTooltip = forwardRef<HTMLButtonElement, FormFieldTooltipProps>(
  (props, ref) => (
    <FieldLabelTooltip
      ref={ref}
      data-slot="form-field-tooltip"
      data-form-field-part="tooltip"
      {...props}
    />
  ),
);

FormFieldTooltip.displayName = 'FormField.Tooltip';
