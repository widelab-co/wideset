import * as SidepanelPrimitive from '@radix-ui/react-dialog';
import { type ComponentRef, forwardRef } from 'react';
import { cn } from 'src/lib/utils';

import type { SidepanelDescriptionProps } from './Sidepanel.types';

const SidepanelDescription = forwardRef<
  ComponentRef<typeof SidepanelPrimitive.Description>,
  SidepanelDescriptionProps
>(({ className, ...props }, ref) => (
  <SidepanelPrimitive.Description
    ref={ref}
    data-slot="sidepanel-description"
    className={cn('text-ws-static-subtle typography-body-lg mt-ws-3', className)}
    {...props}
  />
));

SidepanelDescription.displayName = 'Sidepanel.Description';

export { SidepanelDescription };
