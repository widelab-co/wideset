import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { type ComponentRef, forwardRef } from 'react';
import { cn } from 'src/lib/utils';

import { Checkbox } from '../checkbox/Checkbox';
import { ListItem } from '../list-item/ListItem';
import { useDropdownMenuContext } from './DropdownMenu.context';
import type { DropdownMenuCheckboxItemProps } from './DropdownMenu.types';
import { dropdownMenuCheckboxItemVariants } from './DropdownMenu.variants';

export const DropdownMenuCheckboxItem = forwardRef<
  ComponentRef<typeof DropdownMenuPrimitive.CheckboxItem>,
  DropdownMenuCheckboxItemProps
>(({ asChild, checked = false, disabled, className, children, onClickCapture, ...props }, ref) => {
  const { motion } = useDropdownMenuContext();

  const handleClickCapture: NonNullable<DropdownMenuCheckboxItemProps['onClickCapture']> = (
    event,
  ) => {
    const { nativeEvent, target } = event;
    if (
      !nativeEvent.isTrusted &&
      target instanceof HTMLInputElement &&
      target.type === 'checkbox' &&
      target.getAttribute('aria-hidden') === 'true'
    ) {
      event.stopPropagation();
      return;
    }

    onClickCapture?.(event);
  };

  return (
    <DropdownMenuPrimitive.CheckboxItem
      ref={ref}
      data-slot="dropdown-menu-checkbox-item"
      className={cn(dropdownMenuCheckboxItemVariants({ defaultRow: !asChild }), className)}
      checked={checked}
      disabled={disabled}
      {...props}
      asChild
      onClickCapture={handleClickCapture}
    >
      {asChild ? (
        children
      ) : (
        <ListItem defaultMotion={motion} shouldDisplayCheckmark={false}>
          <ListItem.Prefix aria-hidden="true">
            <Checkbox
              checked={checked}
              disabled={disabled}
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
