import { cva } from 'class-variance-authority';
import { cn } from 'src/lib/utils';

import { menuFadeMotion } from '../../motion/recipes';

export const popupContainerClassName = cn(
  'rounded-ws-container-lg flex w-[492px] flex-col',
  'bg-ws-static-overlay text-ws-static-base',
  'shadow-ws-high',
  'z-ws-popout',
  'outline-hidden',
);

export const popupContainerMotionVariants = cva('', {
  variants: {
    enabled: { true: cn(menuFadeMotion, 'data-[state=closed]:fill-mode-forwards'), false: '' },
  },
  defaultVariants: { enabled: true },
});
