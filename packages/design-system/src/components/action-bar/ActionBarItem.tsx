import * as ToolbarPrimitive from '@radix-ui/react-toolbar';
import { type ComponentRef, forwardRef } from 'react';

import { Tooltip, TooltipTrigger } from '../tooltip/Tooltip';
import { TooltipContent } from '../tooltip/TooltipContent';
import { TooltipLabel } from '../tooltip/TooltipLabel';
import type { ActionBarItemProps } from './ActionBar.types';

const ActionBarItem = forwardRef<ComponentRef<typeof ToolbarPrimitive.Button>, ActionBarItemProps>(
  ({ tooltip, ...props }, ref) => {
    const item = <ToolbarPrimitive.Button ref={ref} data-slot="action-bar-item" {...props} />;

    if (tooltip === undefined || tooltip === null) return item;

    return (
      <Tooltip size="sm" arrow={false}>
        <TooltipTrigger asChild>{item}</TooltipTrigger>
        <TooltipContent>
          <TooltipLabel>{tooltip}</TooltipLabel>
        </TooltipContent>
      </Tooltip>
    );
  },
);

ActionBarItem.displayName = 'ActionBar.Item';

export { ActionBarItem };
