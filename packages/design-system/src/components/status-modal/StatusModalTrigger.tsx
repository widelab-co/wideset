import * as ModalPrimitive from '@radix-ui/react-dialog';

import type { StatusModalTriggerProps } from './StatusModal.types';

export const StatusModalTrigger = ({ ref, ...props }: StatusModalTriggerProps) => (
  <ModalPrimitive.Trigger ref={ref} data-slot="status-modal-trigger" {...props} />
);

StatusModalTrigger.displayName = 'StatusModal.Trigger';
