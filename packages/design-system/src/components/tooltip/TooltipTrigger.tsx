import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import * as React from 'react';

import type { TooltipTriggerProps } from './Tooltip.types';

export const TooltipTrigger = React.forwardRef<
  React.ComponentRef<typeof TooltipPrimitive.Trigger>,
  TooltipTriggerProps
>((props, ref) => <TooltipPrimitive.Trigger ref={ref} data-slot="tooltip-trigger" {...props} />);

TooltipTrigger.displayName = 'Tooltip.Trigger';
