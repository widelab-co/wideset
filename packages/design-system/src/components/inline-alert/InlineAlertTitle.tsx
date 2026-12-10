import { forwardRef } from 'react';
import { cn } from 'src/lib/utils';
import { hasContent } from 'src/logic/helpers';

import type { InlineAlertTitleProps } from './InlineAlert.types';

const InlineAlertTitle = forwardRef<HTMLSpanElement, InlineAlertTitleProps>(
  ({ className, children, ...props }, ref) => {
    if (!hasContent(children)) return null;

    return (
      <span
        ref={ref}
        data-slot="inline-alert-title"
        className={cn('typography-label-strong-sm', className)}
        {...props}
      >
        {children}
      </span>
    );
  },
);

InlineAlertTitle.displayName = 'InlineAlert.Title';

export { InlineAlertTitle };
