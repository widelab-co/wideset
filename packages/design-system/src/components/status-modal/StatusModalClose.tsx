import * as ModalPrimitive from '@radix-ui/react-dialog';
import * as React from 'react';

import type { StatusModalCloseProps } from './StatusModal.types';

export const StatusModalClose = React.forwardRef<
  React.ComponentRef<typeof ModalPrimitive.Close>,
  StatusModalCloseProps
>((props, ref) => <ModalPrimitive.Close ref={ref} data-slot="status-modal-close" {...props} />);

StatusModalClose.displayName = 'StatusModal.Close';
