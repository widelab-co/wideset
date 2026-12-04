import * as ModalPrimitive from '@radix-ui/react-dialog';
import * as React from 'react';

import type { StatusModalTriggerProps } from './StatusModal.types';

export const StatusModalTrigger = React.forwardRef<
  React.ComponentRef<typeof ModalPrimitive.Trigger>,
  StatusModalTriggerProps
>((props, ref) => <ModalPrimitive.Trigger ref={ref} data-slot="status-modal-trigger" {...props} />);

StatusModalTrigger.displayName = 'StatusModal.Trigger';
