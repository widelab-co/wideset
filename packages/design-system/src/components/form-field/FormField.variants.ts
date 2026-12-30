import { cva } from 'class-variance-authority';

export const formFieldVariants = cva(
  [
    'items-start',
    'has-[>:is([data-slot=checkbox-group],[data-slot=radio-button-group])]:[--form-field-gap:var(--spacing-ws-7)]',
  ],
  {
    variants: {
      variant: {
        vertical: [
          'grid grid-cols-[minmax(0,max-content)_auto_minmax(0,1fr)] justify-items-stretch gap-y-(--form-field-gap) [--form-field-gap:var(--spacing-ws-4)]',
          '[&>[data-form-field-part=label]]:col-start-1 [&>[data-form-field-part=label]]:row-start-1',
          '[&>[data-form-field-part=tooltip]]:col-start-2 [&>[data-form-field-part=tooltip]]:row-start-1',
          'not-has-[>[data-form-field-part=aside]]:has-[>[data-form-field-part=label]]:[&>[data-form-field-part=tooltip]]:ms-ws-3',
          '[&>:not([data-form-field-part=label],[data-form-field-part=tooltip],[data-form-field-part=aside])]:col-span-full [:where(&>:not([data-form-field-part=label],[data-form-field-part=tooltip],[data-form-field-part=aside]))]:max-w-full',
          'has-[>[data-form-field-part=aside]]:gap-x-ws-3 has-[>[data-form-field-part=aside]]:flex has-[>[data-form-field-part=aside]]:flex-wrap has-[>[data-form-field-part=aside]]:gap-y-[0]',
          "has-[>[data-form-field-part=aside]]:before:order-1 has-[>[data-form-field-part=aside]]:before:h-(--form-field-gap) has-[>[data-form-field-part=aside]]:before:basis-full has-[>[data-form-field-part=aside]]:before:content-['']",
          'has-[>[data-form-field-part=aside]]:[&>:is([data-form-field-part=label],[data-form-field-part=tooltip])]:me-auto has-[>[data-form-field-part=aside]]:has-[>[data-form-field-part=tooltip]]:[&>[data-form-field-part=label]]:me-[0]',
          '[&>[data-form-field-part=aside]]:ml-[0] not-has-[>:is([data-form-field-part=label],[data-form-field-part=tooltip])]:[&>[data-form-field-part=aside]]:ms-auto',
          'has-[>[data-form-field-part=aside]]:[&>:not([data-form-field-part=label],[data-form-field-part=tooltip],[data-form-field-part=aside])]:order-1 has-[>[data-form-field-part=aside]]:[&>:not([data-form-field-part=label],[data-form-field-part=tooltip],[data-form-field-part=aside])]:flex-none has-[>[data-form-field-part=aside]]:[:where(&>:not([data-form-field-part=label],[data-form-field-part=tooltip],[data-form-field-part=aside]))]:w-full',
          'has-[>[data-form-field-part=aside]]:[&>:not([data-form-field-part=label],[data-form-field-part=tooltip],[data-form-field-part=aside],:is(input,select)[aria-hidden],[type=hidden])~:not([data-form-field-part=label],[data-form-field-part=tooltip],[data-form-field-part=aside],:is(input,select)[aria-hidden],[type=hidden])]:mt-(--form-field-gap) has-[>[data-form-field-part=aside]]:[&>:not([data-form-field-part=label],[data-form-field-part=tooltip],[data-form-field-part=aside],:is(input,select)[aria-hidden],[type=hidden])~:not([data-form-field-part=label],[data-form-field-part=tooltip],[data-form-field-part=aside],:is(input,select)[aria-hidden],[type=hidden])]:basis-full',
        ],
        horizontal: [
          'grid',
          '[&>[data-form-field-part=label]]:col-start-1 [&>[data-form-field-part=label]]:row-start-1',
          '[&>[data-form-field-part=tooltip]]:col-start-2 [&>[data-form-field-part=tooltip]]:row-start-1',
          'has-[>[data-form-field-part=label]]:[&>[data-form-field-part=tooltip]]:ms-ws-3',
          '[&>[data-form-field-part=aside]]:col-span-3 [&>[data-form-field-part=aside]]:col-start-1 [&>[data-form-field-part=aside]]:row-start-2 [&>[data-form-field-part=aside]]:ml-[0]',
          'has-[>:is([data-form-field-part=label],[data-form-field-part=tooltip])]:[&>[data-form-field-part=aside]]:mt-ws-3',
          'has-[>[data-form-field-part=aside]]:grid-rows-[auto_auto_minmax(0,1fr)]',
          'has-[>[data-form-field-part=aside]]:[&>:not([data-form-field-part=label],[data-form-field-part=tooltip],[data-form-field-part=aside],[data-form-field-part=message],:is(input,select)[aria-hidden],[type=hidden])]:row-end-4',
          'has-[>[data-form-field-part=aside]]:[&>[data-form-field-part=message]]:row-start-3',
          '[--form-field-gap:var(--spacing-ws-5)]',
          'grid-cols-[auto_auto_minmax(0,1fr)_var(--form-field-gap)_minmax(0,calc(100%_-_min(100%,10rem)_-_var(--form-field-gap)))]',
          'grid-rows-[auto_minmax(0,1fr)]',
          '[&>:not([data-form-field-part=label],[data-form-field-part=tooltip],[data-form-field-part=aside],[data-form-field-part=message],:is(input,select)[aria-hidden],[type=hidden])]:col-start-5 [&>:not([data-form-field-part=label],[data-form-field-part=tooltip],[data-form-field-part=aside],[data-form-field-part=message],:is(input,select)[aria-hidden],[type=hidden])]:row-span-2 [&>:not([data-form-field-part=label],[data-form-field-part=tooltip],[data-form-field-part=aside],[data-form-field-part=message],:is(input,select)[aria-hidden],[type=hidden])]:row-start-1',
          '[&>:not([data-form-field-part=label],[data-form-field-part=tooltip],[data-form-field-part=aside],[data-form-field-part=message],:is(input,select)[aria-hidden],[type=hidden])~:not([data-form-field-part=label],[data-form-field-part=tooltip],[data-form-field-part=aside],[data-form-field-part=message],:is(input,select)[aria-hidden],[type=hidden])]:mt-ws-4 [&>:not([data-form-field-part=label],[data-form-field-part=tooltip],[data-form-field-part=aside],[data-form-field-part=message],:is(input,select)[aria-hidden],[type=hidden])~:not([data-form-field-part=label],[data-form-field-part=tooltip],[data-form-field-part=aside],[data-form-field-part=message],:is(input,select)[aria-hidden],[type=hidden])]:row-auto',
          'has-[>:not([data-form-field-part=label],[data-form-field-part=tooltip],[data-form-field-part=aside],[data-form-field-part=message],:is(input,select)[aria-hidden],[type=hidden])~:not([data-form-field-part=label],[data-form-field-part=tooltip],[data-form-field-part=aside],[data-form-field-part=message],:is(input,select)[aria-hidden],[type=hidden])]:[&>:not([data-form-field-part=label],[data-form-field-part=tooltip],[data-form-field-part=aside],[data-form-field-part=message],:is(input,select)[aria-hidden],[type=hidden])]:row-end-auto',
          '[&>[data-form-field-part=message]]:col-span-3 [&>[data-form-field-part=message]]:col-start-1 [&>[data-form-field-part=message]]:row-start-2',
          'has-[>:is([data-form-field-part=label],[data-form-field-part=tooltip],[data-form-field-part=aside])]:[&>[data-form-field-part=message]]:mt-ws-3',
        ],
      },
    },
    defaultVariants: {
      variant: 'vertical',
    },
  },
);
