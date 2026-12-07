import * as ModalPrimitive from '@radix-ui/react-dialog';
import type * as React from 'react';

import { StatusModalContext } from './StatusModal.context';
import type { StatusModalProps } from './StatusModal.types';
import { StatusModalBody } from './StatusModalBody';
import { StatusModalClose } from './StatusModalClose';
import { StatusModalContent } from './StatusModalContent';
import { StatusModalFooter } from './StatusModalFooter';
import { StatusModalOverlay } from './StatusModalOverlay';
import { StatusModalTitle } from './StatusModalTitle';
import { StatusModalTrigger } from './StatusModalTrigger';

const StatusModal = (({
  status = 'neutral',
  orientation = 'horizontal',
  showCloseButton = true,
  children,
  ...props
}: StatusModalProps) => (
  <StatusModalContext.Provider value={{ status, orientation, showCloseButton }}>
    <ModalPrimitive.Root {...props}>{children}</ModalPrimitive.Root>
  </StatusModalContext.Provider>
)) as React.FC<StatusModalProps> & {
  Body: typeof StatusModalBody;
  Close: typeof StatusModalClose;
  Content: typeof StatusModalContent;
  Footer: typeof StatusModalFooter;
  Overlay: typeof StatusModalOverlay;
  Title: typeof StatusModalTitle;
  Trigger: typeof StatusModalTrigger;
};

StatusModal.displayName = 'StatusModal';
StatusModal.Body = StatusModalBody;
StatusModal.Close = StatusModalClose;
StatusModal.Content = StatusModalContent;
StatusModal.Footer = StatusModalFooter;
StatusModal.Overlay = StatusModalOverlay;
StatusModal.Title = StatusModalTitle;
StatusModal.Trigger = StatusModalTrigger;

export { StatusModal };
