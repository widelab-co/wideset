import * as SidepanelPrimitive from '@radix-ui/react-dialog';
import { type ComponentRef, forwardRef } from 'react';
import { cn } from 'src/lib/utils';

import type { SidepanelTitleProps } from './Sidepanel.types';

const SidepanelTitle = forwardRef<
  ComponentRef<typeof SidepanelPrimitive.Title>,
  SidepanelTitleProps
>(({ className, ...props }, ref) => (
  <SidepanelPrimitive.Title
    ref={ref}
    data-slot="sidepanel-title"
    className={cn('text-ws-static-strong typography-subtitle-md', className)}
    {...props}
  />
));

SidepanelTitle.displayName = 'Sidepanel.Title';

export { SidepanelTitle };
