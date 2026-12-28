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
          'gap-x-ws-3 flex flex-wrap gap-y-(--form-field-gap) [--form-field-gap:var(--spacing-ws-4)]',
          '[&>[data-form-field-part=aside]]:ml-[0]',
          '[&>:is([data-form-field-part=label],[data-form-field-part=tooltip])]:me-auto',
          'has-[>[data-form-field-part=tooltip]]:[&>[data-form-field-part=label]]:me-[0]',
          'not-has-[>:is([data-form-field-part=label],[data-form-field-part=tooltip])]:[&>[data-form-field-part=aside]]:ms-auto',
          '[&>[data-form-field-part=control]]:order-1 [&>[data-form-field-part=control]]:basis-full',
          '[&>[data-form-field-part=message]]:order-1 [&>[data-form-field-part=message]]:basis-full',
        ],
        horizontal: [
          'grid',
          '[&>[data-form-field-part=label]]:col-start-1 [&>[data-form-field-part=label]]:row-start-1',
          '[&>[data-form-field-part=tooltip]]:col-start-2 [&>[data-form-field-part=tooltip]]:row-start-1',
          'has-[>[data-form-field-part=label]]:[&>[data-form-field-part=tooltip]]:ms-ws-3',
          '[&>[data-form-field-part=aside]]:col-span-3 [&>[data-form-field-part=aside]]:col-start-1 [&>[data-form-field-part=aside]]:row-start-2 [&>[data-form-field-part=aside]]:ml-[0]',
          'has-[>:is([data-form-field-part=label],[data-form-field-part=tooltip])]:[&>[data-form-field-part=aside]]:mt-ws-3',
          'has-[>[data-form-field-part=aside]]:grid-rows-[auto_auto_minmax(0,1fr)]',
          'has-[>[data-form-field-part=aside]]:[&>[data-form-field-part=control]]:row-end-4',
          'has-[>[data-form-field-part=aside]]:[&>[data-form-field-part=message]]:row-start-3',
          '[--form-field-gap:var(--spacing-ws-5)]',
          'grid-cols-[auto_auto_minmax(0,1fr)_var(--form-field-gap)_minmax(0,calc(100%_-_min(100%,10rem)_-_var(--form-field-gap)))]',
          'grid-rows-[auto_minmax(0,1fr)]',
          '[&>[data-form-field-part=control]]:col-start-5 [&>[data-form-field-part=control]]:row-span-2 [&>[data-form-field-part=control]]:row-start-1',
          '[&>[data-form-field-part=control]~[data-form-field-part=control]]:mt-ws-4 [&>[data-form-field-part=control]~[data-form-field-part=control]]:row-auto',
          'has-[>[data-form-field-part=control]~[data-form-field-part=control]]:[&>[data-form-field-part=control]]:row-end-auto',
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
