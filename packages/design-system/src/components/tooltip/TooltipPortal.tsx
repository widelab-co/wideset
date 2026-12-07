import * as TooltipPrimitive from '@radix-ui/react-tooltip';

import type { TooltipPortalProps } from './Tooltip.types';
import { TooltipPortalContext } from './TooltipContext';

export const TooltipPortal = (props: TooltipPortalProps) => (
  <TooltipPortalContext.Provider value>
    <TooltipPrimitive.Portal {...props} />
  </TooltipPortalContext.Provider>
);

TooltipPortal.displayName = 'Tooltip.Portal';
