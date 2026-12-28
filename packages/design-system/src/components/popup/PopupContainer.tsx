import * as PopoverPrimitive from '@radix-ui/react-popover';
import * as React from 'react';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { FormFieldControlReset } from '../form-field/FormField.context';
import { PopupContainerContext } from './Popup.context';
import type { PopupContainerProps } from './Popup.types';
import { popupContainerClassName, popupContainerMotionVariants } from './Popup.variants';

const PopupContainer = React.forwardRef<
  React.ComponentRef<typeof PopoverPrimitive.Content>,
  PopupContainerProps
>(
  (
    {
      className,
      children,
      align = 'start',
      sideOffset = 8,
      persistent = false,
      onEscapeKeyDown,
      onInteractOutside,
      portalContainer,
      defaultMotion,
      ...props
    },
    ref,
  ) => {
    const motion = useDefaultMotion(defaultMotion);
    const [titleId, setTitleId] = React.useState<string>();
    const [descriptionId, setDescriptionId] = React.useState<string>();
    const contextValue = React.useMemo(() => ({ setTitleId, setDescriptionId }), []);
    const content = (
      <PopoverPrimitive.Content
        ref={ref}
        data-slot="popup-container"
        aria-labelledby={props['aria-label'] ? undefined : titleId}
        aria-describedby={descriptionId}
        align={align}
        sideOffset={sideOffset}
        className={cn(
          popupContainerClassName,
          popupContainerMotionVariants({ enabled: motion }),
          className,
        )}
        onInteractOutside={(event) => {
          if (persistent) event.preventDefault();
          onInteractOutside?.(event);
        }}
        onEscapeKeyDown={(event) => {
          if (persistent) event.preventDefault();
          onEscapeKeyDown?.(event);
        }}
        {...props}
      >
        <PopupContainerContext.Provider value={contextValue}>
          {children}
        </PopupContainerContext.Provider>
      </PopoverPrimitive.Content>
    );

    return (
      <FormFieldControlReset>
        <PopoverPrimitive.Portal container={portalContainer} forceMount={props.forceMount}>
          {content}
        </PopoverPrimitive.Portal>
      </FormFieldControlReset>
    );
  },
);
PopupContainer.displayName = 'Popup.Container';

export { PopupContainer };
