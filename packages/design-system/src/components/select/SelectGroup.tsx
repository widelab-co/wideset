import * as SelectPrimitive from '@radix-ui/react-select';

import type { SelectGroupProps } from './Select.types';

export const SelectGroup = ({ ref, ...props }: SelectGroupProps) => (
  <SelectPrimitive.Group ref={ref} data-slot="select-group" {...props} />
);

SelectGroup.displayName = 'Select.Group';
