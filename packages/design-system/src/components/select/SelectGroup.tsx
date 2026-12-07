import * as SelectPrimitive from '@radix-ui/react-select';
import * as React from 'react';

import type { SelectGroupProps } from './Select.types';

export const SelectGroup = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitive.Group>,
  SelectGroupProps
>((props, ref) => <SelectPrimitive.Group ref={ref} data-slot="select-group" {...props} />);

SelectGroup.displayName = 'Select.Group';
