import { forwardRef } from 'react';

import { cn } from '../../lib/utils';
import type { ActionBarLabelProps } from './ActionBar.types';

const ActionBarLabel = forwardRef<HTMLParagraphElement, ActionBarLabelProps>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      data-slot="action-bar-label"
      className={cn(
        'px-ws-7 typography-label-sm text-ws-static-strong min-w-0 wrap-break-word',
        className,
      )}
      {...props}
    />
  ),
);

ActionBarLabel.displayName = 'ActionBar.Label';

export { ActionBarLabel };
