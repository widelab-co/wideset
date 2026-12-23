import { cva } from 'class-variance-authority';

export const fileItemVariants = cva('gap-ws-7 flex flex-col', {
  variants: {
    variant: {
      uncontained: '',
      contained: 'rounded-ws-container-md py-ws-7 pr-ws-7 pl-ws-9',
    },
    state: {
      uploading: '',
      success: '',
      error: '',
    },
  },
  defaultVariants: {
    variant: 'contained',
    state: 'success',
  },
  compoundVariants: [
    {
      variant: 'contained',
      state: 'uploading',
      className: 'bg-ws-dynamic-tertiary-alpha-strong-default',
    },
    {
      variant: 'contained',
      state: 'success',
      className: 'bg-ws-dynamic-tertiary-alpha-strong-default',
    },
    {
      variant: 'contained',
      state: 'error',
      className: 'bg-ws-dynamic-danger-alpha-strong-default',
    },
  ],
});

export const fileItemContentVariants = cva(
  [
    'gap-y-ws-7 flex flex-wrap items-center',
    '[&>[data-slot=file-item-error]]:order-1 [&>[data-slot=file-item-error]]:basis-full',
    '[&>[data-slot=file-item-message]]:order-2 [&>[data-slot=file-item-message]]:basis-full',
    '[&>[data-slot=file-item-error]+[data-slot=file-item-message]]:mt-[calc(var(--spacing-ws-3)-var(--spacing-ws-7))]',
  ],
  {
    variants: {
      state: {
        uploading: 'gap-x-ws-9',
        success: 'gap-x-ws-7',
        error: 'gap-x-ws-7',
      },
    },
    defaultVariants: {
      state: 'success',
    },
  },
);
