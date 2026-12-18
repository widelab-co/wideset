import * as SidepanelPrimitive from '@radix-ui/react-dialog';
import type * as React from 'react';
import { cn } from 'src/lib/utils';

const SidepanelDescription = ({
  ref,
  className,
  ...props
}: React.ComponentProps<typeof SidepanelPrimitive.Description>) => (
  <SidepanelPrimitive.Description
    ref={ref}
    data-slot="sidepanel-description"
    className={cn('text-ws-static-subtle typography-body-lg mt-ws-3', className)}
    {...props}
  />
);

SidepanelDescription.displayName = 'Sidepanel.Description';

export { SidepanelDescription };
