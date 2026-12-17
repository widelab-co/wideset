import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { cn } from 'src/lib/utils';

import type { DropdownMenuLabelProps } from './DropdownMenu.types';
import { dropdownMenuLabelVariants } from './DropdownMenu.variants';

export const DropdownMenuLabel = ({ ref, className, inset, ...props }: DropdownMenuLabelProps) => (
  <DropdownMenuPrimitive.Label
    ref={ref}
    data-slot="dropdown-menu-label"
    className={cn(dropdownMenuLabelVariants({ inset }), className)}
    {...props}
  />
);

DropdownMenuLabel.displayName = 'DropdownMenu.Label';
