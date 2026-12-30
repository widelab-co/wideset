import * as ModalPrimitive from '@radix-ui/react-dialog';
import { cn } from 'src/lib/utils';

import type { ModalDescriptionProps } from './Modal.types';

const ModalDescription = ({ ref, className, ...props }: ModalDescriptionProps) => (
  <ModalPrimitive.Description
    ref={ref}
    data-slot="modal-description"
    className={cn('text-ws-static-subtle typography-body-md mt-ws-5 pb-ws-2', className)}
    {...props}
  />
);
ModalDescription.displayName = 'Modal.Description';

export { ModalDescription };
