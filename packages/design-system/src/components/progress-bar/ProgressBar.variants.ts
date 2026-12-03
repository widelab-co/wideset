import { cva } from 'class-variance-authority';

// Figma's 24px icon overhangs the 20px ring slot; the negative margin keeps the slot at 20px.
export const progressBarCircleIconVariants = cva('size-ws-control-lg -m-ws-2', {
  variants: {
    status: {
      success: 'text-(--ws-dynamic-fill-success-default)',
      error: 'text-(--ws-dynamic-text-danger-default)',
    },
  },
});
