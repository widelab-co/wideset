import * as SelectPrimitive from '@radix-ui/react-select';

import type { SelectItemIndicatorProps } from './Select.types';

export const SelectItemIndicator = ({ ref, ...props }: SelectItemIndicatorProps) => (
  <SelectPrimitive.ItemIndicator ref={ref} data-slot="select-item-indicator" {...props} />
);

SelectItemIndicator.displayName = 'Select.ItemIndicator';
