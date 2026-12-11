import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { type ComponentRef, forwardRef, type PointerEvent, useContext, useRef } from 'react';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { FormFieldControlReset } from '../form-field/FormField.context';
import { DropdownMenuContext, DropdownMenuPortalContext } from './DropdownMenu.context';
import type { DropdownMenuContentProps } from './DropdownMenu.types';
import {
  dropdownMenuCollisionPadding,
  dropdownMenuContentClassName,
  dropdownMenuContentMotionVariants,
} from './DropdownMenu.variants';

export const DropdownMenuContent = forwardRef<
  ComponentRef<typeof DropdownMenuPrimitive.Content>,
  DropdownMenuContentProps
>(
  (
    {
      className,
      sideOffset = 4,
      collisionPadding = dropdownMenuCollisionPadding,
      onCloseAutoFocus,
      onPointerDown,
      portalContainer,
      defaultMotion,
      ...props
    },
    ref,
  ) => {
    const motion = useDefaultMotion(defaultMotion);
    const { container, hasExplicitPortal } = useContext(DropdownMenuPortalContext);
    const panelContainer = hasExplicitPortal ? container : portalContainer;
    const lastPointerTime = useRef(0);

    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
      lastPointerTime.current = Date.now();
      onPointerDown?.(event);
    };

    const handleCloseAutoFocus = (event: Event) => {
      if (Date.now() - lastPointerTime.current < 300) {
        event.preventDefault();
      }

      onCloseAutoFocus?.(event);
    };

    const content = (
      <DropdownMenuPortalContext.Provider
        value={{ container: panelContainer, hasExplicitPortal: false }}
      >
        <DropdownMenuPrimitive.Content
          ref={ref}
          data-slot="dropdown-menu-content"
          sideOffset={sideOffset}
          collisionPadding={collisionPadding}
          onCloseAutoFocus={handleCloseAutoFocus}
          onPointerDown={handlePointerDown}
          className={cn(
            dropdownMenuContentClassName,
            dropdownMenuContentMotionVariants({ enabled: motion }),
            className,
          )}
          {...props}
        />
      </DropdownMenuPortalContext.Provider>
    );

    return (
      <DropdownMenuContext.Provider value={{ motion }}>
        <FormFieldControlReset>
          {hasExplicitPortal ? (
            content
          ) : (
            <DropdownMenuPrimitive.Portal
              container={panelContainer ?? undefined}
              forceMount={props.forceMount}
            >
              {content}
            </DropdownMenuPrimitive.Portal>
          )}
        </FormFieldControlReset>
      </DropdownMenuContext.Provider>
    );
  },
);

DropdownMenuContent.displayName = 'DropdownMenu.Content';
