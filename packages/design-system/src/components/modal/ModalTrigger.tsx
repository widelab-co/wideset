import * as ModalPrimitive from '@radix-ui/react-dialog';

import type { ModalTriggerProps } from './Modal.types';

export const ModalTrigger = ({ ref, ...props }: ModalTriggerProps) => (
  <ModalPrimitive.Trigger ref={ref} data-slot="modal-trigger" {...props} />
);

ModalTrigger.displayName = 'Modal.Trigger';
