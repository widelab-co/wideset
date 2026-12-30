import type * as PopoverPrimitive from '@radix-ui/react-popover';
import type { ComponentProps } from 'react';

import type { MotionProps } from '../../motion/Motion.types';

export type PopupProps = ComponentProps<typeof PopoverPrimitive.Root>;

/** The portal destination for floating content. */
export type PopupPortalProps = ComponentProps<typeof PopoverPrimitive.Portal>;

/** The control that opens or toggles the associated content. */
export type PopupTriggerProps = ComponentProps<typeof PopoverPrimitive.Trigger>;

/** A control that closes the associated dialog. */
export type PopupCloseProps = ComponentProps<typeof PopoverPrimitive.Close>;

/** The floating surface or stack containing feedback content. */
export type PopupContainerProps = ComponentProps<typeof PopoverPrimitive.Content> &
  MotionProps & {
    /** Prevents dismissal on Escape or when users click or move focus outside. */
    persistent?: boolean;
    /** DOM element to portal the popup content into. Defaults to `document.body`. */
    portalContainer?: PopupPortalProps['container'];
  };

/** The header area for a title and supporting content. */
export type PopupHeaderProps = ComponentProps<'div'>;

/** The primary title text. */
export type PopupTitleProps = ComponentProps<'h2'>;

/** Supporting descriptive text. */
export type PopupDescriptionProps = ComponentProps<'p'>;

/** The content surface rendered within `Popup`. */
export type PopupContentProps = ComponentProps<'div'> & {
  /** Additional className applied to the inner scroll content wrapper. */
  contentClassName?: string;
};

/** The action area beneath the main content. */
export type PopupFooterProps = ComponentProps<'div'>;
