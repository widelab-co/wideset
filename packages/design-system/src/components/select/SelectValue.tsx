import * as SelectPrimitive from '@radix-ui/react-select';

import type { SelectValueProps } from './Select.types';

export const SelectValue = ({ ref, ...props }: SelectValueProps) => (
  <SelectPrimitive.Value ref={ref} data-slot="select-value" {...props} />
);

SelectValue.displayName = 'Select.Value';
