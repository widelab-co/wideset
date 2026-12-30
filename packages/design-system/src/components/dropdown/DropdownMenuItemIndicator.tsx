import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';

import type { DropdownMenuItemIndicatorProps } from './DropdownMenu.types';

export const DropdownMenuItemIndicator = ({ ref, ...props }: DropdownMenuItemIndicatorProps) => (
  <DropdownMenuPrimitive.ItemIndicator
    ref={ref}
    data-slot="dropdown-menu-item-indicator"
    {...props}
  />
);

DropdownMenuItemIndicator.displayName = 'DropdownMenu.ItemIndicator';
