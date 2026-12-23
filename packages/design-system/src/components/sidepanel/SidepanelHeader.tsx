import * as React from 'react';
import { cn } from 'src/lib/utils';

import type { SidepanelHeaderProps } from './Sidepanel.types';
import { sidepanelHeaderVariants } from './Sidepanel.variants';

/** When adding Actions, wrap the title and description in one element beside Actions. */
const SidepanelHeader = React.forwardRef<HTMLDivElement, SidepanelHeaderProps>(
  ({ className, divider = true, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="sidepanel-header"
      className={cn(sidepanelHeaderVariants({ divider }), className)}
      {...props}
    />
  ),
);
SidepanelHeader.displayName = 'Sidepanel.Header';

export { SidepanelHeader };
