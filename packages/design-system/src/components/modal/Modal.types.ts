import type * as ModalPrimitive from '@radix-ui/react-dialog';
import type { ComponentProps, ReactElement } from 'react';

import type { MotionProps } from '../../motion/Motion.types';

export type ModalProps = ModalPrimitive.DialogProps;

/** The content surface rendered within `Modal`. */
export type ModalContentProps = ComponentProps<typeof ModalPrimitive.Content> &
  MotionProps & {
    /** Renders the close button in the top-right corner. Defaults to `true`. */
    showCloseButton?: boolean;
    /** Accessible label for that close button. Defaults to `'Close modal'`. */
    closeAriaLabel?: string;
    /** Prevents closing the modal by outside click and Escape key. */
    persistent?: boolean;
    /** Focuses into modal after opening. */
    autoFocusOnOpen?: boolean;
  };

/** A close icon button, or a single caller-provided control when using `asChild`. */
export type ModalCloseProps = Omit<
  ComponentProps<typeof ModalPrimitive.Close>,
  'asChild' | 'children'
> &
  ({ asChild: true; children: ReactElement } | { asChild?: false; children?: never });

/** The header area for a title and supporting content. */
export type ModalHeaderProps = ComponentProps<'div'>;

/** The main content area. */
export type ModalBodyProps = ComponentProps<'div'>;

/** The action area beneath the main content. */
export type ModalFooterProps = ComponentProps<'div'> & {
  /** Footer layout. `extension` separates the secondary and primary actions; defaults to `default`. */
  variant?: 'default' | 'extension';
};

/** Props for `Modal.Trigger` — the Radix Dialog trigger. */
export type ModalTriggerProps = ComponentProps<typeof ModalPrimitive.Trigger>;

/** Props for `Modal.Title`. */
export type ModalTitleProps = ComponentProps<typeof ModalPrimitive.Title>;

/** Props for `Modal.Description`. */
export type ModalDescriptionProps = ComponentProps<typeof ModalPrimitive.Description>;

/** Props for `Modal.Overlay` — the scrim behind the content. */
export type ModalOverlayProps = ComponentProps<typeof ModalPrimitive.Overlay> & MotionProps;
