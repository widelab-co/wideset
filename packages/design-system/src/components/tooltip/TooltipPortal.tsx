import * as TooltipPrimitive from '@radix-ui/react-tooltip';

import type { TooltipPortalProps } from './Tooltip.types';
import { TooltipPortalContext } from './TooltipContext';

export const TooltipPortal = (props: TooltipPortalProps) => (
  <TooltipPortalContext value>
    <TooltipPrimitive.Portal {...props} />
  </TooltipPortalContext>
);

TooltipPortal.displayName = 'Tooltip.Portal';
