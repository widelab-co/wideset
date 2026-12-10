import type { VariantProps } from 'class-variance-authority';
import type {
  ForwardRefExoticComponent,
  HTMLAttributes,
  PropsWithoutRef,
  ReactNode,
  RefAttributes,
} from 'react';

import type { ButtonProps } from '../button/Button.types';
import type { inlineAlertVariants } from './InlineAlert.variants';

/** Semantic tone of the alert visuals and iconography. */
export type InlineAlertStatus = NonNullable<VariantProps<typeof inlineAlertVariants>['status']>;

/** Layout direction of the alert content and action area. */
export type InlineAlertOrientation = NonNullable<
  VariantProps<typeof inlineAlertVariants>['orientation']
>;

/** Persistent feedback within a page section. */
export type InlineAlertProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  'children' | 'className' | 'title'
> &
  VariantProps<typeof inlineAlertVariants> & {
    /** Additional CSS classes merged with the alert root element. */
    className?: string;
    /** Alert content: `InlineAlert.Title`, `InlineAlert.Message` and `InlineAlert.Action`. */
    children?: ReactNode;
    /** Controlled visibility state. When `true`, the alert is hidden. */
    dismissed?: boolean;
    /** Called when the user presses the dismiss button. */
    onDismiss?: () => void;
    /** When `true`, the dismiss button is not rendered. */
    persistent?: boolean;
    /** Accessible label for the dismiss button. Defaults to `'Dismiss'`. */
    dismissAriaLabel?: string;
  };

/** The primary title text. */
export type InlineAlertTitleProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** Short heading content rendered above or before the alert message. Renders nothing when empty. */
  children: ReactNode;
};

/** The message displayed inside the feedback surface. */
export type InlineAlertMessageProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** Main inline message content. Renders nothing when empty. */
  children: ReactNode;
};

/**
 * Props forwarded to `InlineAlert.Action`.
 * Inherits the full `Button` API and defaults to `preset="border"`, `variant="secondary"`,
 * and `size="sm"` when those props are not provided.
 */
export interface InlineAlertActionProps extends ButtonProps {}

export type InlineAlertWithSubComponents = ForwardRefExoticComponent<
  PropsWithoutRef<InlineAlertProps> & RefAttributes<HTMLDivElement>
> & {
  Title: ForwardRefExoticComponent<
    PropsWithoutRef<InlineAlertTitleProps> & RefAttributes<HTMLSpanElement>
  >;
  Message: ForwardRefExoticComponent<
    PropsWithoutRef<InlineAlertMessageProps> & RefAttributes<HTMLSpanElement>
  >;
  Action: ForwardRefExoticComponent<
    PropsWithoutRef<InlineAlertActionProps> & RefAttributes<HTMLButtonElement>
  >;
};
