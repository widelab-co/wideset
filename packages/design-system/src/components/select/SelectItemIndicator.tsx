import * as SelectPrimitive from '@radix-ui/react-select';
import * as React from 'react';

import type { SelectItemIndicatorProps } from './Select.types';

export const SelectItemIndicator = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitive.ItemIndicator>,
  SelectItemIndicatorProps
>((props, ref) => (
  <SelectPrimitive.ItemIndicator ref={ref} data-slot="select-item-indicator" {...props} />
));

SelectItemIndicator.displayName = 'Select.ItemIndicator';
