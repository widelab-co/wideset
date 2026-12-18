import type { RemixiconComponentType } from '@remixicon/react';
import {
  RiCheckboxCircleFill,
  RiCloseLine,
  RiErrorWarningFill,
  RiInformationFill,
} from '@remixicon/react';
import { forwardRef, useState } from 'react';
import { cn } from 'src/lib/utils';

import { IconButton } from '../button/IconButton';
import type {
  InlineAlertProps,
  InlineAlertStatus,
  InlineAlertWithSubComponents,
} from './InlineAlert.types';
import {
  inlineAlertContentVariants,
  inlineAlertIconVariants,
  inlineAlertVariants,
} from './InlineAlert.variants';
import { InlineAlertAction } from './InlineAlertAction';
import { InlineAlertMessage } from './InlineAlertMessage';
import { InlineAlertTitle } from './InlineAlertTitle';

const iconsMap: Record<InlineAlertStatus, RemixiconComponentType> = {
  error: RiErrorWarningFill,
  warning: RiErrorWarningFill,
  success: RiCheckboxCircleFill,
  info: RiInformationFill,
};

const InlineAlert = forwardRef<HTMLDivElement, InlineAlertProps>(
  (
    {
      className,
      status = 'info',
      orientation = 'horizontal',
      dismissed,
      onDismiss,
      persistent = false,
      dismissAriaLabel = 'Dismiss',
      children,
      ...props
    },
    ref,
  ) => {
    const IconComponent = iconsMap[status as InlineAlertStatus];
    const [isDismissed, setIsDismissed] = useState(false);

    const isControlled = dismissed !== undefined;
    const isVisible = isControlled ? !dismissed : !isDismissed;

    const dismiss = () => {
      if (!isControlled) {
        setIsDismissed(true);
      }

      onDismiss?.();
    };

    const icon = (
      <IconComponent
        data-slot="inline-alert-icon"
        aria-hidden="true"
        focusable="false"
        className={inlineAlertIconVariants({ status })}
      />
    );

    const closeButton = persistent ? null : (
      <IconButton
        icon={RiCloseLine}
        preset="ghost"
        variant="secondary"
        size="sm"
        aria-label={dismissAriaLabel}
        onClick={dismiss}
        className={cn('text-inherit', orientation === 'horizontal' && 'self-center')}
      />
    );

    if (!isVisible) return null;

    return (
      <div
        ref={ref}
        data-slot="inline-alert"
        className={cn(inlineAlertVariants({ status, orientation }), className)}
        role={status === 'error' ? 'alert' : 'status'}
        {...props}
      >
        {icon}
        <div
          data-slot="inline-alert-content"
          className={inlineAlertContentVariants({ orientation })}
        >
          {children}
        </div>
        {closeButton}
      </div>
    );
  },
) as InlineAlertWithSubComponents;

InlineAlert.displayName = 'InlineAlert';
InlineAlert.Title = InlineAlertTitle;
InlineAlert.Message = InlineAlertMessage;
InlineAlert.Action = InlineAlertAction;

export { InlineAlert };
