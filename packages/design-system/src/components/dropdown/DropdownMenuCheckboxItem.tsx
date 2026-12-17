import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';

import type { DropdownMenuCheckboxItemProps } from './DropdownMenu.types';

export const DropdownMenuCheckboxItem = ({ ref, ...props }: DropdownMenuCheckboxItemProps) => (
  <DropdownMenuPrimitive.CheckboxItem
    ref={ref}
    data-slot="dropdown-menu-checkbox-item"
    {...props}
  />
);

DropdownMenuCheckboxItem.displayName = 'DropdownMenu.CheckboxItem';
