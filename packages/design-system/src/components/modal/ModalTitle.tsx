import * as ModalPrimitive from '@radix-ui/react-dialog';
import { type ComponentRef, forwardRef } from 'react';
import { cn } from 'src/lib/utils';

import type { ModalTitleProps } from './Modal.types';

const ModalTitle = forwardRef<ComponentRef<typeof ModalPrimitive.Title>, ModalTitleProps>(
  ({ className, ...props }, ref) => (
    <ModalPrimitive.Title
      ref={ref}
      data-slot="modal-title"
      className={cn('text-ws-static-strong typography-subtitle-sm pt-ws-2 last:pb-ws-2', className)}
      {...props}
    />
  ),
);
ModalTitle.displayName = 'Modal.Title';

export { ModalTitle };
