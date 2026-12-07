import { cva } from 'class-variance-authority';

export const progressBarCircleIconVariants = cva('size-ws-control-lg -m-ws-2', {
  variants: {
    status: {
      success: 'text-(--ws-dynamic-fill-success-default)',
      error: 'text-(--ws-dynamic-text-danger-default)',
    },
  },
});
