import * as SelectPrimitive from '@radix-ui/react-select';
import * as React from 'react';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { DropdownMenu } from '../dropdown/DropdownMenu';
import { useSelectContext } from './Select.context';
import type { SelectContentProps } from './Select.types';
import { selectContentMotionVariants, selectContentVariants } from './Select.variants';

export const SelectContent = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitive.Content>,
  SelectContentProps
>(
  (
    {
      className,
      children,
      position = 'popper',
      shouldUsePrimitive = true,
      portalContainer,
      defaultMotion,
      ...props
    },
    ref,
  ) => {
    const { motion: selectMotion } = useSelectContext();
    const motion = useDefaultMotion(defaultMotion ?? selectMotion);

    if (!shouldUsePrimitive) {
      return (
        <DropdownMenu.Content
          ref={ref as React.Ref<React.ComponentRef<typeof DropdownMenu.Content>>}
          data-slot="select-content"
          portalContainer={portalContainer}
          defaultMotion={motion}
          collisionPadding={10}
          className={cn(
            'p-ws-3 ws-scrollbar flex max-h-[min(18rem,var(--radix-dropdown-menu-content-available-height))] min-w-[max(var(--radix-dropdown-menu-trigger-width),var(--spacing-ws-28))] flex-col overflow-auto',
            className,
          )}
          {...props}
        >
          {children}
        </DropdownMenu.Content>
      );
    }

    return (
      <SelectPrimitive.Portal container={portalContainer}>
        <SelectPrimitive.Content
          ref={ref}
          data-slot="select-content"
          className={cn(
            selectContentVariants({ position }),
            selectContentMotionVariants({ enabled: motion }),
            'max-h-[var(--radix-select-content-available-height)]',
            className,
          )}
          sideOffset={4}
          position={position}
          {...props}
        >
          <SelectPrimitive.Viewport className="p-ws-3 flex max-h-[18rem] flex-col overflow-y-auto">
            {children}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    );
  },
);

SelectContent.displayName = 'Select.Content';
