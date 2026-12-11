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
import { SystemAlertContext } from './SystemAlert.context';
import type {
  SystemAlertProps,
  SystemAlertStatus,
  SystemAlertWithSubComponents,
} from './SystemAlert.types';
import {
  systemAlertIconVariants,
  systemAlertOnColorActionClassName,
  systemAlertVariants,
} from './SystemAlert.variants';
import { SystemAlertAction } from './SystemAlertAction';
import { SystemAlertMessage } from './SystemAlertMessage';

const iconsMap: Record<SystemAlertStatus, RemixiconComponentType | null> = {
  negative: RiErrorWarningFill,
  notice: RiErrorWarningFill,
  positive: RiCheckboxCircleFill,
  info: RiInformationFill,
  neutral: null,
};

const SystemAlert = forwardRef<HTMLDivElement, SystemAlertProps>(
  (
    {
      className,
      status = 'info',
      emphasis = 'low',
      dismissed,
      onDismiss,
      dismissible = true,
      dismissAriaLabel = 'Dismiss',
      children,
      ...props
    },
    ref,
  ) => {
    const [isDismissed, setIsDismissed] = useState(false);

    const isControlled = dismissed !== undefined;
    const isVisible = isControlled ? !dismissed : !isDismissed;

    const IconComponent = iconsMap[status];
    const actionVariant = emphasis === 'high' && status !== 'notice' ? 'inverse' : 'secondary';

    const dismiss = () => {
      if (!isControlled) {
        setIsDismissed(true);
      }

      onDismiss?.();
    };

    if (!isVisible) return null;

    return (
      <SystemAlertContext.Provider value={{ emphasis, status }}>
        <div
          ref={ref}
          data-slot="system-alert"
          className={cn(systemAlertVariants({ status, emphasis }), className)}
          role={status === 'negative' ? 'alert' : 'status'}
          {...props}
        >
          {IconComponent && (
            <IconComponent
              data-slot="system-alert-icon"
              aria-hidden="true"
              focusable="false"
              className={systemAlertIconVariants({ status, emphasis })}
            />
          )}
          {children}
          {dismissible && (
            <IconButton
              icon={RiCloseLine}
              preset="ghost"
              variant={actionVariant}
              size="xs"
              aria-label={dismissAriaLabel}
              onClick={dismiss}
              className={cn(
                'order-last shrink-0',
                emphasis === 'high' && systemAlertOnColorActionClassName,
              )}
            />
          )}
        </div>
      </SystemAlertContext.Provider>
    );
  },
) as SystemAlertWithSubComponents;

SystemAlert.displayName = 'SystemAlert';

SystemAlert.Message = SystemAlertMessage;
SystemAlert.Action = SystemAlertAction;

export { SystemAlert };
