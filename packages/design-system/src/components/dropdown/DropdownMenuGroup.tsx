import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';

import type { DropdownMenuGroupProps } from './DropdownMenu.types';

export const DropdownMenuGroup = ({ ref, ...props }: DropdownMenuGroupProps) => (
  <DropdownMenuPrimitive.Group ref={ref} data-slot="dropdown-menu-group" {...props} />
);

DropdownMenuGroup.displayName = 'DropdownMenu.Group';
