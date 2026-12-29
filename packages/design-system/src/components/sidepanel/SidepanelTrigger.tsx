import * as SidepanelPrimitive from '@radix-ui/react-dialog';

import type { SidepanelTriggerProps } from './Sidepanel.types';

const SidepanelTrigger = ({ ref, ...props }: SidepanelTriggerProps) => (
  <SidepanelPrimitive.Trigger ref={ref} data-slot="sidepanel-trigger" {...props} />
);
SidepanelTrigger.displayName = 'Sidepanel.Trigger';

export { SidepanelTrigger };
