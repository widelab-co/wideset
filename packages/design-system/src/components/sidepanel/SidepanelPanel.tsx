import * as SidepanelPrimitive from '@radix-ui/react-dialog';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { FormFieldControlReset } from '../form-field/FormField.context';
import type { SidepanelPanelProps } from './Sidepanel.types';
import { sidepanelPanelMotionVariants, sidepanelPanelVariants } from './Sidepanel.variants';
import { SidepanelOverlay } from './SidepanelOverlay';

const SidepanelPanel = ({
  ref,
  side = 'right',
  size,
  className,
  children,
  portalContainer,
  defaultMotion,
  ...props
}: SidepanelPanelProps) => {
  const motion = useDefaultMotion(defaultMotion);

  return (
    <FormFieldControlReset>
      <SidepanelPrimitive.Portal container={portalContainer}>
        <SidepanelOverlay defaultMotion={motion} />
        <SidepanelPrimitive.Content
          ref={ref}
          data-slot="sidepanel-panel"
          className={cn(
            sidepanelPanelVariants({ side, size }),
            sidepanelPanelMotionVariants({ enabled: motion, side }),
            className,
          )}
          {...props}
        >
          {children}
        </SidepanelPrimitive.Content>
      </SidepanelPrimitive.Portal>
    </FormFieldControlReset>
  );
};

SidepanelPanel.displayName = 'Sidepanel.Panel';

export { SidepanelPanel };
