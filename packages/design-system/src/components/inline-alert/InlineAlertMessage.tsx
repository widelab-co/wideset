import { forwardRef } from 'react';
import { cn } from 'src/lib/utils';

import type { InlineAlertMessageProps } from './InlineAlert.types';

const InlineAlertMessage = forwardRef<HTMLSpanElement, InlineAlertMessageProps>(
  ({ className, children, ...props }, ref) => {
    if (children == null || children === false || children === '') return null;

    return (
      <span
        ref={ref}
        data-slot="inline-alert-message"
        className={cn('typography-body-md', className)}
        {...props}
      >
        {children}
      </span>
    );
  },
);

InlineAlertMessage.displayName = 'InlineAlert.Message';

export { InlineAlertMessage };
