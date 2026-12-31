import { FieldLabelTooltip } from '../field-label/FieldLabelTooltip';
import type { FormFieldTooltipProps } from './FormField.types';

export const FormFieldTooltip = ({ ref, ...props }: FormFieldTooltipProps) => (
  <FieldLabelTooltip
    ref={ref}
    data-slot="form-field-tooltip"
    data-form-field-part="tooltip"
    {...props}
  />
);

FormFieldTooltip.displayName = 'FormField.Tooltip';
