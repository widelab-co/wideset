import { cva } from 'class-variance-authority';

export const inlineAlertVariants = cva('rounded-ws-container-md gap-ws-7 px-ws-9 flex', {
  variants: {
    status: {
      error: 'bg-ws-semantic-negative text-ws-semantic-on-subtle-negative',
      warning: 'bg-ws-semantic-notice text-ws-semantic-on-subtle-notice',
      success: 'bg-ws-semantic-positive text-ws-semantic-on-subtle-positive',
      info: 'bg-ws-semantic-info text-ws-semantic-on-subtle-info',
    },
    orientation: {
      horizontal: 'py-ws-7',
      vertical: 'py-ws-9',
    },
  },
  defaultVariants: {
    status: 'info',
    orientation: 'horizontal',
  },
});

export const inlineAlertIconVariants = cva('size-ws-11 shrink-0', {
  variants: {
    status: {
      error: 'text-ws-semantic-negative',
      warning: 'text-ws-semantic-notice',
      success: 'text-ws-semantic-positive',
      info: 'text-ws-semantic-info',
    },
  },
});
