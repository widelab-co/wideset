import * as SelectPrimitive from '@radix-ui/react-select';
import * as React from 'react';

import type { SelectItemTextProps } from './Select.types';

export const SelectItemText = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitive.ItemText>,
  SelectItemTextProps
>((props, ref) => <SelectPrimitive.ItemText ref={ref} data-slot="select-item-text" {...props} />);

SelectItemText.displayName = 'Select.ItemText';
