import { cva } from 'class-variance-authority';
import { cn } from 'src/lib/utils';

import { fieldFocusMotion, fieldShakeWithinMotion } from '../../motion/recipes';

export const textInputVariants = cva(
  cn(
    'text-ws-static-strong relative flex w-full max-w-full items-center overflow-hidden',
    'data-[disabled=true]:text-ws-static-subtle',
  ),
  {
    variants: {
      preset: {
        border: cn(
          'shadow-ws-forms-base bg-ws-static-highlight-base border-ws-dynamic-secondary-default border',
          'data-[disabled=true]:border-ws-dynamic-secondary-disabled data-[disabled=true]:bg-ws-static-alpha-subtle',
          'data-[disabled=true]:hover:not-focus-within:border-ws-dynamic-secondary-disabled',
          'data-[disabled=true]:active:border-ws-dynamic-secondary-disabled',
          'data-[disabled=true]:focus-within:not-active:border-ws-dynamic-secondary-disabled',
        ),
        ghost: cn('border border-transparent bg-transparent', ''),
      },
      variant: {
        // Keep: :active bubbles from affix buttons, so a press would drop the field's focus ring.
        primary: cn(
          'hover:not-focus-within:not-data-[disabled=true]:border-ws-dynamic-secondary-hover',
          'active:not-has-[button:active]:not-data-[disabled=true]:border-ws-dynamic-secondary-pressed',
          'focus-within:not-active:border-ws-dynamic-primary-strong-default focus-within:not-active:shadow-ws-forms-active',
          'focus-within:has-[button:active]:border-ws-dynamic-primary-strong-default focus-within:has-[button:active]:shadow-ws-forms-active',
        ),
        danger: cn(
          'hover:not-focus-within:not-data-[disabled=true]:border-ws-dynamic-danger-strong-hover',
          'active:not-has-[button:active]:not-data-[disabled=true]:border-ws-dynamic-danger-strong-pressed',
          'focus-within:not-active:border-ws-dynamic-danger-strong-default focus-within:not-active:shadow-ws-forms-active-danger',
          'focus-within:has-[button:active]:border-ws-dynamic-danger-strong-default focus-within:has-[button:active]:shadow-ws-forms-active-danger',
        ),
      },
      size: {
        sm: 'typography-label-sm h-ws-forms-sm rounded-ws-control-lg',
        md: 'typography-label-sm h-ws-forms-md rounded-ws-control-lg',
        lg: 'typography-label-md h-ws-forms-lg rounded-ws-control-xl',
      },
    },
    compoundVariants: [
      {
        preset: 'border',
        variant: 'danger',
        className: 'border-ws-dynamic-danger-strong-default',
      },
      {
        preset: 'ghost',
        variant: 'danger',
        className: 'not-data-[disabled=true]:border-ws-dynamic-danger-strong-default',
      },
    ],
    defaultVariants: {
      preset: 'border',
      variant: 'primary',
      size: 'md',
    },
  },
);

export const textInputMotionVariants = cva('', {
  variants: {
    enabled: { true: cn(fieldFocusMotion, fieldShakeWithinMotion), false: '' },
  },
  defaultVariants: { enabled: true },
});

export const textInputInfoVariants = cva(
  cn(
    'text-ws-static-subtle border-ws-static-base flex h-full shrink-0 items-center justify-center',
    'data-[disabled=true]:border-ws-static-base data-[disabled=true]:opacity-50',
    'empty:hidden',
  ),
  {
    variants: {
      size: {
        sm: '',
        md: '',
        lg: '',
      },
      position: {
        prefix: '',
        suffix: '',
      },
      inner: {
        true: '',
        false: '',
      },
      content: {
        text: '',
        icon: '',
        iconButton: '',
        auto: '',
      },
    },
    compoundVariants: [
      {
        position: 'prefix',
        inner: false,
        className: 'border-r',
      },
      {
        position: 'suffix',
        inner: false,
        className: 'border-l',
      },

      { inner: false, size: 'sm', className: 'min-w-ws-forms-sm' },
      { inner: false, size: 'md', className: 'min-w-ws-forms-md' },
      { inner: false, size: 'lg', className: 'min-w-ws-forms-lg' },
      { inner: false, content: 'text', size: ['sm', 'md', 'lg'], className: 'px-ws-7' },
      { inner: false, content: 'icon', size: 'sm', className: 'px-ws-5' },
      { inner: false, content: 'icon', size: ['md', 'lg'], className: 'px-ws-7' },
      { inner: false, content: 'iconButton', size: ['sm', 'md'], className: 'px-ws-3' },
      { inner: false, content: 'iconButton', size: 'lg', className: 'px-ws-5' },

      {
        inner: true,
        position: 'prefix',
        content: 'text',
        size: ['sm', 'md', 'lg'],
        className: 'pl-ws-7',
      },
      { inner: true, position: 'prefix', content: 'icon', size: 'sm', className: 'pl-ws-5' },
      {
        inner: true,
        position: 'prefix',
        content: 'icon',
        size: ['md', 'lg'],
        className: 'pl-ws-7',
      },
      {
        inner: true,
        position: 'prefix',
        content: 'iconButton',
        size: ['sm', 'md'],
        className: 'pl-ws-3',
      },
      { inner: true, position: 'prefix', content: 'iconButton', size: 'lg', className: 'pl-ws-5' },

      {
        inner: true,
        position: 'suffix',
        content: 'text',
        size: ['sm', 'md'],
        className: 'pr-ws-7',
      },
      { inner: true, position: 'suffix', content: 'icon', size: 'sm', className: 'pr-ws-5' },
      { inner: true, position: 'suffix', content: 'icon', size: 'md', className: 'pr-ws-7' },
      {
        inner: true,
        position: 'suffix',
        content: 'iconButton',
        size: ['sm', 'md'],
        className: 'pr-ws-3',
      },
      {
        inner: true,
        position: 'suffix',
        content: ['text', 'icon', 'iconButton', 'auto'],
        size: 'lg',
        className: 'pr-ws-5',
      },

      {
        inner: false,
        content: 'auto',
        size: 'sm',
        className:
          'px-(--text-input-affix-inset) [--text-input-affix-inset:var(--spacing-ws-7)] [&:has(>:not([data-slot=text-input-button])):not(:has(>[data-slot=text-input-icon-button],>[data-slot=text-input-clear-button]))]:[--text-input-affix-inset:var(--spacing-ws-5)] [&:has(>[data-slot=text-input-icon-button],>[data-slot=text-input-clear-button])]:[--text-input-affix-inset:var(--spacing-ws-3)]',
      },
      {
        inner: false,
        content: 'auto',
        size: 'md',
        className:
          'px-(--text-input-affix-inset) [--text-input-affix-inset:var(--spacing-ws-7)] [&:has(>[data-slot=text-input-icon-button],>[data-slot=text-input-clear-button])]:[--text-input-affix-inset:var(--spacing-ws-3)]',
      },
      {
        inner: false,
        content: 'auto',
        size: 'lg',
        className:
          'px-(--text-input-affix-inset) [--text-input-affix-inset:var(--spacing-ws-7)] [&:has(>[data-slot=text-input-icon-button],>[data-slot=text-input-clear-button])]:[--text-input-affix-inset:var(--spacing-ws-5)]',
      },
      {
        inner: true,
        position: 'prefix',
        content: 'auto',
        size: 'sm',
        className:
          'pl-(--text-input-affix-inset) [--text-input-affix-inset:var(--spacing-ws-7)] [&:has(>:not([data-slot=text-input-button])):not(:has(>[data-slot=text-input-icon-button],>[data-slot=text-input-clear-button]))]:[--text-input-affix-inset:var(--spacing-ws-5)] [&:has(>[data-slot=text-input-icon-button],>[data-slot=text-input-clear-button])]:[--text-input-affix-inset:var(--spacing-ws-3)]',
      },
      {
        inner: true,
        position: 'prefix',
        content: 'auto',
        size: 'md',
        className:
          'pl-(--text-input-affix-inset) [--text-input-affix-inset:var(--spacing-ws-7)] [&:has(>[data-slot=text-input-icon-button],>[data-slot=text-input-clear-button])]:[--text-input-affix-inset:var(--spacing-ws-3)]',
      },
      {
        inner: true,
        position: 'prefix',
        content: 'auto',
        size: 'lg',
        className:
          'pl-(--text-input-affix-inset) [--text-input-affix-inset:var(--spacing-ws-7)] [&:has(>[data-slot=text-input-icon-button],>[data-slot=text-input-clear-button])]:[--text-input-affix-inset:var(--spacing-ws-5)]',
      },
      {
        inner: true,
        position: 'suffix',
        content: 'auto',
        size: 'sm',
        className:
          'pr-(--text-input-affix-inset) [--text-input-affix-inset:var(--spacing-ws-7)] [&:has(>:not([data-slot=text-input-button])):not(:has(>[data-slot=text-input-icon-button],>[data-slot=text-input-clear-button]))]:[--text-input-affix-inset:var(--spacing-ws-5)] [&:has(>[data-slot=text-input-icon-button],>[data-slot=text-input-clear-button])]:[--text-input-affix-inset:var(--spacing-ws-3)]',
      },
      {
        inner: true,
        position: 'suffix',
        content: 'auto',
        size: 'md',
        className:
          'pr-(--text-input-affix-inset) [--text-input-affix-inset:var(--spacing-ws-7)] [&:has(>[data-slot=text-input-icon-button],>[data-slot=text-input-clear-button])]:[--text-input-affix-inset:var(--spacing-ws-3)]',
      },
    ],
    defaultVariants: {
      size: 'md',
      position: 'prefix',
      inner: false,
      content: 'icon',
    },
  },
);

export const textInputClearButtonSize = { sm: 'xs', md: 'sm', lg: 'sm' } as const;

export const textInputClearButtonVariants = cva('shrink-0 p-0', {
  variants: {
    size: {
      sm: 'size-ws-11',
      md: 'size-ws-13',
      lg: 'size-ws-14',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

export const textInputClearButtonIconVariants = cva('w-auto p-0', {
  variants: {
    size: {
      sm: 'size-ws-9',
      md: 'size-ws-9',
      lg: 'size-ws-11',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

export const textInputInputVariants = cva(
  cn(
    'placeholder:text-ws-static-subtle h-full w-full appearance-none bg-transparent text-inherit outline-hidden',
    'data-[disabled=true]:opacity-75 data-[disabled=true]:placeholder-shown:opacity-50',
    // Keep: WebKit draws its own cancel button on type="search"; only this reset hides it.
    '[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none',
  ),
  {
    variants: {
      size: {
        sm: 'px-ws-7',
        md: 'px-ws-9',
        lg: 'px-ws-9',
      },
    },
  },
);
