import * as ModalPrimitive from '@radix-ui/react-dialog';
import type * as React from 'react';

import type { ModalProps } from './Modal.types';
import { ModalBody } from './ModalBody';
import { ModalClose } from './ModalClose';
import { ModalContent } from './ModalContent';
import { ModalDescription } from './ModalDescription';
import { ModalFooter } from './ModalFooter';
import { ModalHeader } from './ModalHeader';
import { ModalOverlay } from './ModalOverlay';
import { ModalTitle } from './ModalTitle';
import { ModalTrigger } from './ModalTrigger';

const Modal = ((props: ModalProps) => (
  <ModalPrimitive.Root {...props} />
)) as React.FC<ModalProps> & {
  Body: typeof ModalBody;
  Close: typeof ModalClose;
  Content: typeof ModalContent;
  Description: typeof ModalDescription;
  Footer: typeof ModalFooter;
  Header: typeof ModalHeader;
  Overlay: typeof ModalOverlay;
  Title: typeof ModalTitle;
  Trigger: typeof ModalTrigger;
};

Modal.displayName = 'Modal';
Modal.Body = ModalBody;
Modal.Close = ModalClose;
Modal.Content = ModalContent;
Modal.Description = ModalDescription;
Modal.Footer = ModalFooter;
Modal.Header = ModalHeader;
Modal.Overlay = ModalOverlay;
Modal.Title = ModalTitle;
Modal.Trigger = ModalTrigger;

export { Modal };
