import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { cn } from 'src/lib/utils';

import type { DropdownMenuTriggerProps } from './DropdownMenu.types';
import { dropdownMenuTriggerVariants } from './DropdownMenu.variants';

export const DropdownMenuTrigger = ({
  ref,
  className,
  asChild,
  ...props
}: DropdownMenuTriggerProps) => (
  <DropdownMenuPrimitive.Trigger
    ref={ref}
    data-slot="dropdown-menu-trigger"
    className={cn(dropdownMenuTriggerVariants({ focusOutline: !asChild }), className)}
    asChild={asChild}
    {...props}
  />
);

DropdownMenuTrigger.displayName = 'DropdownMenu.Trigger';
