import { cva } from 'class-variance-authority';

export const inlineAlertVariants = cva(
  'rounded-ws-container-md gap-ws-7 px-ws-9 flex items-center has-[>[data-slot=inline-alert-content]>[data-slot=inline-alert-title]]:items-start',
  {
    variants: {
      status: {
        error: 'bg-ws-semantic-negative text-ws-semantic-on-subtle-negative',
        warning: 'bg-ws-semantic-notice text-ws-semantic-on-subtle-notice',
        success: 'bg-ws-semantic-positive text-ws-semantic-on-subtle-positive',
        info: 'bg-ws-semantic-info text-ws-semantic-on-subtle-info',
      },
      orientation: {
        horizontal: 'py-ws-7',
        vertical:
          'py-ws-9 has-[>[data-slot=inline-alert-content]>:not([data-slot=inline-alert-title],[data-slot=inline-alert-message])]:items-start',
      },
    },
    defaultVariants: {
      status: 'info',
      orientation: 'horizontal',
    },
  },
);

export const inlineAlertContentVariants = cva('flex-1', {
  variants: {
    orientation: {
      horizontal: [
        'gap-x-ws-5 gap-y-ws-2 grid items-center justify-end',
        'has-[>:is([data-slot=inline-alert-title],[data-slot=inline-alert-message])]:grid-cols-[1fr]',
        '[&>:is([data-slot=inline-alert-title],[data-slot=inline-alert-message])]:col-start-1',
        '[&>:nth-child(1_of_[data-slot=inline-alert-title])]:row-start-1',
        'not-has-[>[data-slot=inline-alert-title]]:[&>:nth-child(1_of_[data-slot=inline-alert-message])]:row-start-1',
        'has-[>:nth-child(2_of_[data-slot=inline-alert-title],[data-slot=inline-alert-message])]:[&>[data-slot=inline-alert-title]]:self-end',
        'has-[>:nth-child(2_of_[data-slot=inline-alert-title],[data-slot=inline-alert-message])]:[&>[data-slot=inline-alert-message]]:self-start',
        'has-[>:not([data-slot=inline-alert-title],[data-slot=inline-alert-message])]:[&>:is([data-slot=inline-alert-title],[data-slot=inline-alert-message])]:me-ws-3',
        '[&>:not([data-slot=inline-alert-title],[data-slot=inline-alert-message])]:row-start-1',
        'has-[>:nth-child(2_of_[data-slot=inline-alert-title],[data-slot=inline-alert-message])]:[&>:not([data-slot=inline-alert-title],[data-slot=inline-alert-message])]:row-[1/span_2]',
      ],
      vertical: [
        'gap-x-ws-5 gap-y-ws-2 flex flex-wrap items-center',
        '[&>:is([data-slot=inline-alert-title],[data-slot=inline-alert-message])]:basis-full',
        '[&>[data-slot=inline-alert-title]]:-order-1',
        '[&>:not([data-slot=inline-alert-title],[data-slot=inline-alert-message])]:mt-ws-7 [&>:not([data-slot=inline-alert-title],[data-slot=inline-alert-message])]:order-1',
        'has-[>:is([data-slot=inline-alert-title],[data-slot=inline-alert-message])]:[&>:not([data-slot=inline-alert-title],[data-slot=inline-alert-message])]:mt-ws-6',
      ],
    },
  },
  defaultVariants: {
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
