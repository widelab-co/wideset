import * as SelectPrimitive from '@radix-ui/react-select';
import type * as React from 'react';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { DropdownMenu } from '../dropdown/DropdownMenu';
import { FormFieldControlReset } from '../form-field/FormField.context';
import { useSelectContext } from './Select.context';
import { useSearchFocus } from './Select.hooks';
import type { SelectContentProps } from './Select.types';
import {
  selectContentMotionVariants,
  selectContentVariants,
  selectMenuContentVariants,
  selectViewportVariants,
} from './Select.variants';

export const SelectContent = ({
  ref,
  className,
  children,
  position = 'popper',
  shouldUsePrimitive = true,
  portalContainer,
  defaultMotion,
  onKeyDownCapture,
  onFocus,
  onPointerMoveCapture,
  onPointerLeave,
  onInput,
  ...props
}: SelectContentProps) => {
  const { motion: selectMotion } = useSelectContext();
  const motion = useDefaultMotion(defaultMotion ?? selectMotion);
  const searchFocus = useSearchFocus();

  if (!shouldUsePrimitive) {
    return (
      <DropdownMenu.Content
        ref={ref as React.Ref<React.ComponentRef<typeof DropdownMenu.Content>>}
        data-slot="select-content"
        portalContainer={portalContainer}
        defaultMotion={motion}
        collisionPadding={10}
        className={cn(selectMenuContentVariants(), className)}
        onKeyDownCapture={onKeyDownCapture}
        onFocus={onFocus}
        onPointerMoveCapture={onPointerMoveCapture}
        onPointerLeave={onPointerLeave}
        onInput={onInput}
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
        onKeyDownCapture={(event) => {
          onKeyDownCapture?.(event);
          if (!event.defaultPrevented) searchFocus.onKeyDownCapture(event);
        }}
        onFocus={(event) => {
          onFocus?.(event);
          searchFocus.onFocus(event);
        }}
        onPointerMoveCapture={(event) => {
          onPointerMoveCapture?.(event);
          searchFocus.onPointerMoveCapture(event);
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          searchFocus.forgetHoveredOption();
        }}
        onInput={(event) => {
          onInput?.(event);
          searchFocus.forgetHoveredOption();
        }}
        {...props}
      >
        <SelectPrimitive.Viewport className={selectViewportVariants()}>
          <FormFieldControlReset>{children}</FormFieldControlReset>
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
};

SelectContent.displayName = 'Select.Content';
