import * as SidepanelPrimitive from '@radix-ui/react-dialog';
import { type ComponentRef, forwardRef } from 'react';

import type { SidepanelTriggerProps } from './Sidepanel.types';

const SidepanelTrigger = forwardRef<
  ComponentRef<typeof SidepanelPrimitive.Trigger>,
  SidepanelTriggerProps
>((props, ref) => (
  <SidepanelPrimitive.Trigger ref={ref} data-slot="sidepanel-trigger" {...props} />
));
SidepanelTrigger.displayName = 'Sidepanel.Trigger';

export { SidepanelTrigger };
