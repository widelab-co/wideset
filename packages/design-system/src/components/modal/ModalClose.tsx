import * as ModalPrimitive from '@radix-ui/react-dialog';
import { RiCloseLine } from '@remixicon/react';
import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';

import { IconButton } from '../button/IconButton';
import { useModal } from './Modal.context';
import type { ModalCloseProps } from './Modal.types';

const ModalClose = ({ ref, asChild, className, children, ...props }: ModalCloseProps) => {
  const { motion } = useModal();

  return asChild ? (
    <ModalPrimitive.Close
      ref={ref}
      asChild
      data-slot="modal-close"
      className={className}
      {...props}
    >
      {children}
    </ModalPrimitive.Close>
  ) : (
    <ModalPrimitive.Close ref={ref} asChild>
      <IconButton
        icon={RiCloseLine}
        preset="border"
        variant="secondary"
        size="sm"
        type="button"
        aria-label="Close modal"
        className={cn('size-ws-forms-sm shrink-0 p-0', className)}
        defaultMotion={motion}
        data-slot="modal-close"
        {...omitUndefined(props)}
      />
    </ModalPrimitive.Close>
  );
};
ModalClose.displayName = 'Modal.Close';

export { ModalClose };
