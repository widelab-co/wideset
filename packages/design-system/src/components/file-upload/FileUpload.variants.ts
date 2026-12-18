import { cva } from 'class-variance-authority';
import { cn } from 'src/lib/utils';

import { hoverTintMotion } from '../../motion/recipes';

export const dropzoneVariants = cva(
  cn(
    'rounded-ws-container-md gap-ws-5 p-ws-16 relative flex flex-col items-center justify-center',
    'bg-ws-dynamic-secondary-alpha-default text-ws-static-base',
    '[--dropzone-stroke:var(--border-color-ws-dynamic-secondary-default)]',
    'focus-visible:wds-focus-visible outline-ws-dynamic-primary-strong-default',
  ),
  {
    variants: {
      type: {
        area: cn(
          'cursor-pointer',
          'hover:bg-ws-dynamic-secondary-alpha-hover hover:[--dropzone-stroke:var(--border-color-ws-dynamic-secondary-hover)]',
          'active:bg-ws-dynamic-secondary-alpha-pressed active:[--dropzone-stroke:var(--border-color-ws-dynamic-secondary-pressed)]',
        ),
        button: 'cursor-default',
      },
      isDragActive: {
        true: 'bg-ws-dynamic-secondary-alpha-hover [--dropzone-stroke:var(--border-color-ws-dynamic-secondary-hover)]',
        false: '',
      },
      disabled: {
        true: cn(
          'pointer-events-none cursor-default',
          'bg-ws-dynamic-secondary-alpha-default text-ws-static-subtle',
          '[--dropzone-stroke:var(--border-color-ws-dynamic-secondary-disabled)]',
        ),
        false: '',
      },
    },
    defaultVariants: {
      type: 'area',
      disabled: false,
      isDragActive: false,
    },
  },
);

export const dropzoneMotionVariants = cva('', {
  variants: {
    enabled: { true: hoverTintMotion, false: '' },
  },
  defaultVariants: { enabled: true },
});

export const dropzoneStrokeMotionVariants = cva('', {
  variants: {
    enabled: {
      true: 'transition-[stroke] duration-(--ws-motion-duration-quick) ease-(--ws-motion-ease-out)',
      false: '',
    },
  },
  defaultVariants: { enabled: true },
});
