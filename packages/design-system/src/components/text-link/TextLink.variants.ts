import { cva } from 'class-variance-authority';

/**
 * Figma draws an inline link as the paragraph's own text style in Dynamic/Text/Primary, so there
 * is no typography class: size, weight and line height come from the text around the link. Hover
 * and press follow LinkButton's primary states.
 */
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
