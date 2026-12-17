import * as SidepanelPrimitive from '@radix-ui/react-dialog';
import type * as React from 'react';
import { cn } from 'src/lib/utils';

const SidepanelTitle = ({
  ref,
  className,
  ...props
}: React.ComponentProps<typeof SidepanelPrimitive.Title>) => (
  <SidepanelPrimitive.Title
    ref={ref}
    data-slot="sidepanel-title"
    className={cn('text-ws-static-strong typography-subtitle-md', className)}
    {...props}
  />
);

SidepanelTitle.displayName = 'Sidepanel.Title';

export { SidepanelTitle };
