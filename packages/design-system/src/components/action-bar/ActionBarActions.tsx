import * as ToolbarPrimitive from '@radix-ui/react-toolbar';
import { type ComponentRef, forwardRef } from 'react';

import { cn } from '../../lib/utils';
import type { ActionBarActionsProps } from './ActionBar.types';

const ActionBarActions = forwardRef<
  ComponentRef<typeof ToolbarPrimitive.Root>,
  ActionBarActionsProps
>(({ className, 'aria-label': ariaLabel = 'Actions', ...props }, ref) => (
  <ToolbarPrimitive.Root
    ref={ref}
    data-slot="action-bar-actions"
    aria-label={ariaLabel}
    className={cn(
      'gap-ws-3 px-ws-7 py-ws-4 flex min-w-0 flex-wrap items-center self-stretch',
      'rounded-ws-control-xl bg-ws-static-foreground shadow-ws-controls-control',
      className,
    )}
    {...props}
  />
));

ActionBarActions.displayName = 'ActionBar.Actions';

export { ActionBarActions };
