import { cva } from 'class-variance-authority';

import { cn } from '../../lib/utils';

export const actionBarVariants = cva(
  cn(
    'z-ws-sticky fixed flex items-center data-[state=closed]:pointer-events-none data-[state=closed]:opacity-0',
    'gap-ws-5 p-ws-2 rounded-ws-container-md bg-ws-static-background shadow-ws-high',
    'w-max max-w-[calc(100%-2*var(--spacing-ws-9))] flex-wrap',
  ),
  {
    variants: {
      position: {
        top: 'top-ws-9',
        bottom: 'bottom-ws-9',
      },
      align: {
        left: 'left-ws-9',
        center: 'left-1/2 -translate-x-1/2',
        right: 'right-ws-9',
      },
    },
    defaultVariants: {
      position: 'bottom',
      align: 'center',
    },
  },
);

export const actionBarLabelVariants = cva(
  'px-ws-7 typography-label-sm text-ws-static-strong min-w-0 wrap-break-word',
);

export const actionBarActionsVariants = cva(
  cn(
    'gap-ws-3 px-ws-7 py-ws-4 flex min-w-0 flex-wrap items-center self-stretch',
    'rounded-ws-control-xl bg-ws-static-foreground shadow-ws-controls-control',
  ),
);

export const actionBarMotionVariants = cva('', {
  variants: {
    enabled: {
      true: cn(
        'data-[state=open]:animate-in data-[state=closed]:animate-out',
        'data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0',
        'ease-(--ws-motion-ease-smooth-out) data-[state=open]:duration-(--ws-motion-duration-slow)',
        'data-[state=closed]:duration-(--ws-motion-duration-medium)',
      ),
      false: '',
    },
    position: {
      top: '',
      bottom: '',
    },
  },
  compoundVariants: [
    {
      enabled: true,
      position: 'top',
      className:
        'data-[state=open]:ws-slide-in-from-top-4 data-[state=closed]:ws-slide-out-to-top-4',
    },
    {
      enabled: true,
      position: 'bottom',
      className:
        'data-[state=open]:slide-in-from-bottom-ws-4 data-[state=closed]:slide-out-to-bottom-ws-4',
    },
  ],
  defaultVariants: { enabled: true, position: 'bottom' },
});
