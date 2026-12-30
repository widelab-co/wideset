import * as SidepanelPrimitive from '@radix-ui/react-dialog';
import { cn } from 'src/lib/utils';

import type { SidepanelDescriptionProps } from './Sidepanel.types';

const SidepanelDescription = ({ ref, className, ...props }: SidepanelDescriptionProps) => (
  <SidepanelPrimitive.Description
    ref={ref}
    data-slot="sidepanel-description"
    className={cn('text-ws-static-subtle typography-body-lg mt-ws-3', className)}
    {...props}
  />
);

SidepanelDescription.displayName = 'Sidepanel.Description';

export { SidepanelDescription };
