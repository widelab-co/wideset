import { forwardRef } from 'react';

import { cn } from '../../lib/utils';
import type { ActionBarLabelProps } from './ActionBar.types';
import { actionBarLabelVariants } from './ActionBar.variants';

const ActionBarLabel = forwardRef<HTMLParagraphElement, ActionBarLabelProps>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      data-slot="action-bar-label"
      className={cn(actionBarLabelVariants(), className)}
      {...props}
    />
  ),
);

ActionBarLabel.displayName = 'ActionBar.Label';

export { ActionBarLabel };
