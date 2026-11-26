import { cva } from 'class-variance-authority';

export const formFieldVariants = cva(
  'flex gap-(--form-field-gap) has-[>[data-slot=form-field-content]>:is([data-slot=checkbox-group],[data-slot=radio-button-group])]:[--form-field-gap:var(--spacing-ws-7)]',
  {
    variants: {
      variant: {
        vertical: 'flex-col [--form-field-gap:var(--spacing-ws-4)]',
        horizontal: 'flex-row items-start [--form-field-gap:var(--spacing-ws-5)]',
      },
    },
    defaultVariants: {
      variant: 'vertical',
    },
  },
);

export const formFieldLabelVariants = cva('', {
  variants: {
    variant: {
      vertical: '',
      horizontal: 'gap-ws-3 flex w-full max-w-[10rem] shrink-0 flex-col',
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
      vertical: 'has-[>:is([data-slot=checkbox-group],[data-slot=radio-button-group])]:gap-ws-7',
      horizontal: 'min-w-0 flex-1',
    },
  },
  defaultVariants: {
    variant: 'vertical',
  },
});
