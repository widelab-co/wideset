import { cva } from 'class-variance-authority';

export const formFieldVariants = cva('flex', {
  variants: {
    variant: {
      vertical: 'gap-ws-4 flex-col',
      horizontal: 'gap-ws-5 flex-row items-start',
    },
  },
  defaultVariants: {
    variant: 'vertical',
  },
});

export const formFieldLabelVariants = cva('', {
  variants: {
    variant: {
      vertical: '',
      horizontal: 'gap-ws-4 flex w-full max-w-[10rem] shrink-0 flex-col',
    },
  },
  defaultVariants: {
    variant: 'vertical',
  },
});

export const formFieldLabelRowVariants = cva('gap-ws-3 flex items-start');

export const formFieldContentVariants = cva('gap-ws-4 flex flex-col', {
  variants: {
    variant: {
      vertical: '',
      horizontal: 'min-w-0 flex-1',
    },
  },
  defaultVariants: {
    variant: 'vertical',
  },
});
