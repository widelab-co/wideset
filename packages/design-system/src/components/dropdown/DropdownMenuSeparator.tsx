import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { cn } from 'src/lib/utils';

import type { DropdownMenuSeparatorProps } from './DropdownMenu.types';
import { dropdownMenuSeparatorClassName } from './DropdownMenu.variants';

export const DropdownMenuSeparator = ({ ref, className, ...props }: DropdownMenuSeparatorProps) => (
  <DropdownMenuPrimitive.Separator
    ref={ref}
    data-slot="dropdown-menu-separator"
    className={cn(dropdownMenuSeparatorClassName, className)}
    {...props}
  />
);

DropdownMenuSeparator.displayName = 'DropdownMenu.Separator';
