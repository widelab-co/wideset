import * as TooltipPrimitive from '@radix-ui/react-tooltip';

import type { TooltipTriggerProps } from './Tooltip.types';

export const TooltipTrigger = ({ ref, ...props }: TooltipTriggerProps) => (
  <TooltipPrimitive.Trigger ref={ref} data-slot="tooltip-trigger" {...props} />
);

TooltipTrigger.displayName = 'Tooltip.Trigger';
