import { cva } from 'class-variance-authority';

export const textLinkVariants = cva(
  [
    'text-ws-dynamic-primary-default',
    'hover:text-ws-dynamic-primary-hover active:text-ws-dynamic-primary-pressed',
    'focus-visible:wds-focus-visible outline-ws-dynamic-primary-strong-default rounded-ws-control-sm focus-visible:select-text',
  ],
  {
    variants: {
      underline: {
        always: 'underline',
        hover: 'hover:underline focus-visible:underline',
      },
    },
    defaultVariants: {
      underline: 'always',
    },
  },
);
