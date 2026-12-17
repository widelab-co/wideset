import * as SelectPrimitive from '@radix-ui/react-select';
import { cn } from 'src/lib/utils';

import type { SelectLabelProps } from './Select.types';

export const SelectLabel = ({ ref, className, ...props }: SelectLabelProps) => (
  <SelectPrimitive.Label
    ref={ref}
    data-slot="select-label"
    className={cn(
      'text-ws-dynamic-secondary-default typography-label-sm px-ws-5 py-ws-3',
      className,
    )}
    {...props}
  />
);

SelectLabel.displayName = 'Select.Label';
