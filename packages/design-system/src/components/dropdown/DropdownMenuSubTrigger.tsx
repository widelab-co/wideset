import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { RiArrowRightSLine } from '@remixicon/react';
import { cn } from 'src/lib/utils';

import { ListItem } from '../list-item/ListItem';
import { useDropdownMenuContext } from './DropdownMenu.context';
import type { DropdownMenuSubTriggerProps } from './DropdownMenu.types';
import {
  dropdownMenuSubTriggerIconClassName,
  dropdownMenuSubTriggerSuffixClassName,
  dropdownMenuSubTriggerVariants,
} from './DropdownMenu.variants';

export const DropdownMenuSubTrigger = ({
  ref,
  asChild,
  className,
  children,
  ...props
}: DropdownMenuSubTriggerProps) => {
  const { motion } = useDropdownMenuContext();

  return (
    <DropdownMenuPrimitive.SubTrigger
      ref={ref}
      data-slot="dropdown-menu-sub-trigger"
      className={cn(dropdownMenuSubTriggerVariants({ defaultRow: !asChild }), className)}
      {...props}
      asChild
    >
      {asChild ? (
        children
      ) : (
        <ListItem defaultMotion={motion}>
          {children}
          <ListItem.Suffix className={dropdownMenuSubTriggerSuffixClassName}>
            <RiArrowRightSLine
              aria-hidden="true"
              focusable="false"
              className={dropdownMenuSubTriggerIconClassName}
            />
          </ListItem.Suffix>
        </ListItem>
      )}
    </DropdownMenuPrimitive.SubTrigger>
  );
};

DropdownMenuSubTrigger.displayName = 'DropdownMenu.SubTrigger';
