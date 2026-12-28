import * as SidepanelPrimitive from '@radix-ui/react-dialog';
import { RiCloseLine } from '@remixicon/react';
import { type ComponentRef, forwardRef } from 'react';
import { cn } from 'src/lib/utils';

import { IconButton } from '../button/IconButton';
import type { SidepanelCloseProps } from './Sidepanel.types';
import { sidepanelCloseClassName } from './Sidepanel.variants';

const SidepanelClose = forwardRef<
  ComponentRef<typeof SidepanelPrimitive.Close>,
  SidepanelCloseProps
>(({ asChild, className, children, ...props }, ref) =>
  asChild ? (
    <SidepanelPrimitive.Close
      ref={ref}
      asChild
      data-slot="sidepanel-close"
      className={className}
      {...props}
    >
      {children}
    </SidepanelPrimitive.Close>
  ) : (
    <SidepanelPrimitive.Close ref={ref} asChild>
      <IconButton
        icon={RiCloseLine}
        preset="border"
        variant="secondary"
        size="sm"
        className={cn(sidepanelCloseClassName, className)}
        data-slot="sidepanel-close"
        {...props}
        aria-label={props['aria-label'] ?? 'Close sidepanel'}
      />
    </SidepanelPrimitive.Close>
  ),
);
SidepanelClose.displayName = 'Sidepanel.Close';

export { SidepanelClose };
