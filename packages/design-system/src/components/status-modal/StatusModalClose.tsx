import * as ModalPrimitive from '@radix-ui/react-dialog';

import type { StatusModalCloseProps } from './StatusModal.types';

export const StatusModalClose = ({ ref, ...props }: StatusModalCloseProps) => (
  <ModalPrimitive.Close ref={ref} data-slot="status-modal-close" {...props} />
);

StatusModalClose.displayName = 'StatusModal.Close';
