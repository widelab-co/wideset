import { DropdownMenu } from '../dropdown/DropdownMenu';
import { useFormFieldControl, useFormFieldControlPart } from '../form-field/FormField.context';
import type { MultiSelectTriggerProps } from './MultiSelect.types';

export const MultiSelectTrigger = ({ ref, ...props }: MultiSelectTriggerProps) => {
  const fieldAria = useFormFieldControl(props);
  const controlPart = useFormFieldControlPart();
  return (
    <DropdownMenu.Trigger
      ref={ref}
      data-slot="multi-select-trigger"
      {...controlPart}
      {...props}
      {...fieldAria}
    />
  );
};

MultiSelectTrigger.displayName = 'MultiSelect.Trigger';
