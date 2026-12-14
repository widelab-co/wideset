import type { VariantProps } from 'class-variance-authority';
import type {
  ForwardRefExoticComponent,
  HTMLAttributes,
  PropsWithoutRef,
  ReactNode,
  RefAttributes,
} from 'react';

import type { ButtonProps } from '../button/Button.types';
import type { systemAlertVariants } from './SystemAlert.variants';

export type SystemAlertStatus = NonNullable<VariantProps<typeof systemAlertVariants>['status']>;

export type SystemAlertEmphasis = NonNullable<VariantProps<typeof systemAlertVariants>['emphasis']>;

export type SystemAlertContextValue = {
  emphasis: SystemAlertEmphasis;
  status: SystemAlertStatus;
};

/** A dismissible page-level status message. */
export type SystemAlertProps = HTMLAttributes<HTMLDivElement> & {
  /** The semantic status of the alert. Defaults to `'info'`. */
  status?: SystemAlertStatus;
  /** Controls whether the alert uses subtle or inverse styling. */
  emphasis?: SystemAlertEmphasis;
  /** Controls whether the alert is hidden. */
  dismissed?: boolean;
  /** Callback fired when the dismiss button is clicked. */
  onDismiss?: () => void;
  /** When true, renders the dismiss button. */
  dismissible?: boolean;
  /** Accessible label for the dismiss button. Defaults to `'Dismiss'`. */
  dismissAriaLabel?: string;
  /** Alert content: `SystemAlert.Message` and `SystemAlert.Action`. */
  children?: ReactNode;
};

/** The message displayed inside the feedback surface. */
export type SystemAlertMessageProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** Main alert message content. Renders nothing when empty. */
  children: ReactNode;
};

/** An action styled for `SystemAlert`. */
export type SystemAlertActionProps = ButtonProps;

export type SystemAlertWithSubComponents = ForwardRefExoticComponent<
  PropsWithoutRef<SystemAlertProps> & RefAttributes<HTMLDivElement>
> & {
  Message: ForwardRefExoticComponent<
    PropsWithoutRef<SystemAlertMessageProps> & RefAttributes<HTMLSpanElement>
  >;
  Action: ForwardRefExoticComponent<
    PropsWithoutRef<SystemAlertActionProps> & RefAttributes<HTMLButtonElement>
  >;
};
