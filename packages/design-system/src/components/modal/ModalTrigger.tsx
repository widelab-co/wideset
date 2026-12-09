import * as ModalPrimitive from '@radix-ui/react-dialog';
import * as React from 'react';

import type { ModalTriggerProps } from './Modal.types';

export const ModalTrigger = React.forwardRef<
  React.ComponentRef<typeof ModalPrimitive.Trigger>,
  ModalTriggerProps
>((props, ref) => <ModalPrimitive.Trigger ref={ref} data-slot="modal-trigger" {...props} />);

ModalTrigger.displayName = 'Modal.Trigger';
