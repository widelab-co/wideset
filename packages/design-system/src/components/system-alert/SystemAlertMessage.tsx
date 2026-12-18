import { cn } from 'src/lib/utils';
import { hasContent } from 'src/logic/helpers';

import type { SystemAlertMessageProps } from './SystemAlert.types';

const SystemAlertMessage = ({ ref, className, children, ...props }: SystemAlertMessageProps) => {
  if (!hasContent(children)) return null;

  return (
    <span
      ref={ref}
      data-slot="system-alert-message"
      className={cn('typography-label-strong-sm py-ws-4 -order-1 min-w-0', className)}
      {...props}
    >
      {children}
    </span>
  );
};

SystemAlertMessage.displayName = 'SystemAlert.Message';

export { SystemAlertMessage };
