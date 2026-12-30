import { cn } from 'src/lib/utils';
import { hasContent } from 'src/logic/helpers';

import type { InlineAlertMessageProps } from './InlineAlert.types';

const InlineAlertMessage = ({ ref, className, children, ...props }: InlineAlertMessageProps) => {
  if (!hasContent(children)) return null;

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
};

InlineAlertMessage.displayName = 'InlineAlert.Message';

export { InlineAlertMessage };
