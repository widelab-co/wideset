import { type ComponentRef, forwardRef } from 'react';

import { DropdownMenu } from '../dropdown/DropdownMenu';
import { useFormFieldControl } from '../form-field/FormField.context';
import type { MultiSelectTriggerProps } from './MultiSelect.types';

export const MultiSelectTrigger = forwardRef<
  ComponentRef<typeof DropdownMenu.Trigger>,
  MultiSelectTriggerProps
>((props, ref) => {
  const fieldAria = useFormFieldControl(props);
  return (
    <DropdownMenu.Trigger ref={ref} data-slot="multi-select-trigger" {...props} {...fieldAria} />
  );
});

MultiSelectTrigger.displayName = 'MultiSelect.Trigger';
