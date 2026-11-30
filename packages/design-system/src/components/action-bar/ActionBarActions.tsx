import * as ToolbarPrimitive from '@radix-ui/react-toolbar';
import { type ComponentRef, forwardRef } from 'react';

import { cn } from '../../lib/utils';
import type { ActionBarActionsProps } from './ActionBar.types';
import { actionBarActionsVariants } from './ActionBar.variants';

const ActionBarActions = forwardRef<
  ComponentRef<typeof ToolbarPrimitive.Root>,
  ActionBarActionsProps
>(({ className, 'aria-label': ariaLabel = 'Actions', ...props }, ref) => (
  <ToolbarPrimitive.Root
    ref={ref}
    data-slot="action-bar-actions"
    aria-label={ariaLabel}
    className={cn(actionBarActionsVariants(), className)}
    {...props}
  />
));

ActionBarActions.displayName = 'ActionBar.Actions';

export { ActionBarActions };
