import * as SelectPrimitive from '@radix-ui/react-select';
import * as React from 'react';

import type { SelectValueProps } from './Select.types';

export const SelectValue = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitive.Value>,
  SelectValueProps
>((props, ref) => <SelectPrimitive.Value ref={ref} data-slot="select-value" {...props} />);

SelectValue.displayName = 'Select.Value';
