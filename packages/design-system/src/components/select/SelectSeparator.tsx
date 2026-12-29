import * as SelectPrimitive from '@radix-ui/react-select';
import { cn } from 'src/lib/utils';

import type { SelectSeparatorProps } from './Select.types';

export const SelectSeparator = ({ ref, className, ...props }: SelectSeparatorProps) => (
  <SelectPrimitive.Separator
    ref={ref}
    data-slot="select-separator"
    className={cn('border-ws-static-base my-ws-3 border-t', className)}
    {...props}
  />
);

SelectSeparator.displayName = 'Select.Separator';
