import { cva } from 'class-variance-authority';

import { hoverTintMotion } from '../../motion/recipes';

export const multiSelectTriggerVariants = cva('', {
  variants: {
    size: {
      sm: 'py-ws-3',
      md: 'py-ws-5',
      lg: 'py-ws-5',
    },
    tagsGrow: {
      true: 'h-auto max-h-none overflow-visible',
      false: '',
    },
  },
  compoundVariants: [
    { size: 'sm', tagsGrow: false, class: 'h-ws-14' },
    { size: 'md', tagsGrow: false, class: 'h-ws-16' },
    { size: 'lg', tagsGrow: false, class: 'h-ws-18' },
    { size: 'sm', tagsGrow: true, class: 'min-h-ws-14' },
    { size: 'md', tagsGrow: true, class: 'min-h-ws-16' },
    { size: 'lg', tagsGrow: true, class: 'min-h-ws-18' },
  ],
  defaultVariants: {
    size: 'md',
    tagsGrow: false,
  },
});

export const multiSelectValueRowVariants = cva('', {
  variants: {
    tags: {
      true: '-mx-ws-5',
      false: '',
    },
  },
  defaultVariants: {
    tags: false,
  },
});

export const multiSelectTagRemoveMotionVariants = cva('', {
  variants: {
    enabled: { true: hoverTintMotion, false: '' },
  },
  defaultVariants: { enabled: true },
});
