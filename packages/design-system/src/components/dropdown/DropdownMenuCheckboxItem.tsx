import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { type ComponentRef, forwardRef } from 'react';
import { cn } from 'src/lib/utils';

import { Checkbox } from '../checkbox/Checkbox';
import { ListItem } from '../list-item/ListItem';
import { useDropdownMenuContext } from './DropdownMenu.context';
import type { DropdownMenuCheckboxItemProps } from './DropdownMenu.types';
import { dropdownMenuCheckboxItemClassName } from './DropdownMenu.variants';

export const DropdownMenuCheckboxItem = forwardRef<
  ComponentRef<typeof DropdownMenuPrimitive.CheckboxItem>,
  DropdownMenuCheckboxItemProps
>(({ asChild, checked = false, disabled, className, children, ...props }, ref) => {
  const { motion } = useDropdownMenuContext();

  return (
    <DropdownMenuPrimitive.CheckboxItem
      ref={ref}
      data-slot="dropdown-menu-checkbox-item"
      className={asChild ? className : cn(dropdownMenuCheckboxItemClassName, className)}
      checked={checked}
      disabled={disabled}
      {...props}
      asChild
    >
      {asChild ? (
        children
      ) : (
        <ListItem defaultMotion={motion} shouldDisplayCheckmark={false}>
          <ListItem.Prefix aria-hidden="true">
            <Checkbox
              checked={checked}
              disabled={disabled}
              size="sm"
              tabIndex={-1}
              className="pointer-events-none"
              defaultMotion={motion}
            />
          </ListItem.Prefix>
          {children}
        </ListItem>
      )}
    </DropdownMenuPrimitive.CheckboxItem>
  );
});

DropdownMenuCheckboxItem.displayName = 'DropdownMenu.CheckboxItem';
