import * as SelectPrimitive from '@radix-ui/react-select';

import type { SelectItemTextProps } from './Select.types';

export const SelectItemText = ({ ref, ...props }: SelectItemTextProps) => (
  <SelectPrimitive.ItemText ref={ref} data-slot="select-item-text" {...props} />
);

SelectItemText.displayName = 'Select.ItemText';
