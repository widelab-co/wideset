import * as ModalPrimitive from '@radix-ui/react-dialog';
import { type ComponentRef, forwardRef } from 'react';
import { cn } from 'src/lib/utils';

import type { ModalDescriptionProps } from './Modal.types';

const ModalDescription = forwardRef<
  ComponentRef<typeof ModalPrimitive.Description>,
  ModalDescriptionProps
>(({ className, ...props }, ref) => (
  <ModalPrimitive.Description
    ref={ref}
    data-slot="modal-description"
    className={cn('text-ws-static-subtle typography-body-md mt-ws-5 pb-ws-2', className)}
    {...props}
  />
));
ModalDescription.displayName = 'Modal.Description';

export { ModalDescription };
