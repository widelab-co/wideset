import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';

import type { DropdownMenuRadioGroupProps } from './DropdownMenu.types';

export const DropdownMenuRadioGroup = ({ ref, ...props }: DropdownMenuRadioGroupProps) => (
  <DropdownMenuPrimitive.RadioGroup ref={ref} data-slot="dropdown-menu-radio-group" {...props} />
);

DropdownMenuRadioGroup.displayName = 'DropdownMenu.RadioGroup';
