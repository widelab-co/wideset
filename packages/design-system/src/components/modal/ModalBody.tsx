import { forwardRef } from 'react';
import { cn } from 'src/lib/utils';

import type { ModalBodyProps } from './Modal.types';

const ModalBody = forwardRef<HTMLDivElement, ModalBodyProps>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="modal-body"
    className={cn('p-ws-11 ws-scrollbar grow overflow-y-auto', className)}
    {...props}
  />
));

ModalBody.displayName = 'Modal.Body';

export { ModalBody };
