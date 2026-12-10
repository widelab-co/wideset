import { forwardRef } from 'react';
import { cn } from 'src/lib/utils';

import { Button } from '../button/Button';
import type { InlineAlertActionProps } from './InlineAlert.types';

const InlineAlertAction = forwardRef<HTMLButtonElement, InlineAlertActionProps>(
  (
    { preset = 'border', variant = 'secondary', size = 'sm', children, className, ...props },
    ref,
  ) => (
    <Button
      ref={ref}
      data-slot="inline-alert-action"
      preset={preset}
      variant={variant}
      size={size}
      className={cn('text-inherit', className)}
      {...props}
    >
      {children}
    </Button>
  ),
);

InlineAlertAction.displayName = 'InlineAlert.Action';

export { InlineAlertAction };
