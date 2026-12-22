import * as SelectPrimitive from '@radix-ui/react-select';
import * as React from 'react';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { DropdownMenu } from '../dropdown/DropdownMenu';
import { FormFieldControlReset } from '../form-field/FormField.context';
import { useSelectContext } from './Select.context';
import type { SelectContentProps } from './Select.types';
import {
  selectContentMotionVariants,
  selectContentVariants,
  selectMenuContentVariants,
  selectViewportVariants,
} from './Select.variants';

const isShortcut = (event: React.KeyboardEvent) =>
  (event.ctrlKey || event.metaKey) && !event.getModifierState('AltGraph');

const isTypingKey = (event: React.KeyboardEvent) =>
  !isShortcut(event) && (event.key.length === 1 || event.key === 'Backspace');

const focusSearch = (input: HTMLInputElement) => {
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);
};

const keepKeysWithSearch = (event: React.KeyboardEvent<HTMLDivElement>) => {
  const search = event.currentTarget.querySelector('[data-slot="select-search"]');
  const input = search?.querySelector('input');
  if (!search || !input || search.contains(event.target as Node)) return;

  const firstOption = event.currentTarget.querySelector(
    '[role="option"]:not([aria-disabled="true"])',
  );
  const returnsToSearch =
    (event.key === 'Tab' && event.shiftKey) ||
    (event.key === 'ArrowUp' && event.target === firstOption);

  if (returnsToSearch) {
    event.preventDefault();
    event.stopPropagation();
    focusSearch(input);
    return;
  }

  if (isTypingKey(event)) {
    event.stopPropagation();
    focusSearch(input);
  }
};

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
      onKeyDownCapture,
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
          className={cn(selectMenuContentVariants(), className)}
          onKeyDownCapture={onKeyDownCapture}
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
            if (!event.defaultPrevented) keepKeysWithSearch(event);
          }}
          {...props}
        >
          <SelectPrimitive.Viewport className={selectViewportVariants()}>
            <FormFieldControlReset>{children}</FormFieldControlReset>
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    );
  },
);

SelectContent.displayName = 'Select.Content';
