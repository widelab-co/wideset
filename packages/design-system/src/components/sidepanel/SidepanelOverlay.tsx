import * as SidepanelPrimitive from '@radix-ui/react-dialog';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import type { SidepanelOverlayProps } from './Sidepanel.types';
import { sidepanelOverlayClassName, sidepanelOverlayMotionVariants } from './Sidepanel.variants';

const SidepanelOverlay = ({ ref, className, defaultMotion, ...props }: SidepanelOverlayProps) => {
  const motion = useDefaultMotion(defaultMotion);

  return (
    <SidepanelPrimitive.Overlay
      data-slot="sidepanel-overlay"
      className={cn(
        sidepanelOverlayClassName,
        sidepanelOverlayMotionVariants({ enabled: motion }),
        className,
      )}
      {...props}
      ref={ref}
    />
  );
};

SidepanelOverlay.displayName = 'Sidepanel.Overlay';

export { SidepanelOverlay };
