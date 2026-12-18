import { forwardRef } from 'react';
import { cn } from 'src/lib/utils';

import type { SidepanelActionsProps } from './Sidepanel.types';

const SidepanelActions = forwardRef<HTMLDivElement, SidepanelActionsProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="sidepanel-actions"
      className={cn(
        'gap-ws-5 ms-auto flex max-w-full min-w-0 flex-wrap items-center justify-end',
        className,
      )}
      {...props}
      data-sidepanel-actions=""
    />
  ),
);
SidepanelActions.displayName = 'Sidepanel.Actions';

export { SidepanelActions };
