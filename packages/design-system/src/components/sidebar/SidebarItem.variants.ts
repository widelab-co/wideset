import { cva } from 'class-variance-authority';
import { cn } from 'src/lib/utils';

import { hoverTintMotion } from '../../motion/recipes';

export const sidebarItemVariants = cva(
  cn(
    // Keep: with asChild on a <button> the label would centre.
    'group/sidebar-item rounded-ws-control-lg gap-ws-5 px-ws-5 py-ws-3 flex w-full cursor-pointer items-center text-left no-underline',
    'focus-visible:wds-focus-visible focus-visible:-outline-offset-2 focus-visible:outline-current',
    'hover:not-aria-disabled:bg-ws-dynamic-tertiary-alpha-strong-default hover:not-aria-disabled:text-ws-static-strong',
    'active:not-aria-disabled:bg-ws-dynamic-tertiary-alpha-strong-pressed active:not-aria-disabled:text-ws-static-strong',
    'aria-disabled:text-ws-dynamic-secondary-disabled aria-disabled:pointer-events-none aria-disabled:cursor-default',
  ),
  {
    variants: {
      active: {
        true: 'text-ws-static-strong bg-ws-dynamic-tertiary-alpha-strong-default',
        false: 'text-ws-static-base',
      },
      collapsed: {
        true: 'h-ws-15 justify-center px-0',
        false: 'h-ws-14',
      },
      nested: { true: '', false: '' },
    },
    compoundVariants: [
      {
        nested: true,
        collapsed: false,
        class: 'pl-[calc(var(--spacing-ws-5)*2+var(--spacing-ws-10))]',
      },
    ],
    defaultVariants: { active: false, collapsed: false, nested: false },
  },
);

export const sidebarItemMotionVariants = cva('', {
  variants: {
    enabled: { true: hoverTintMotion, false: '' },
  },
  defaultVariants: { enabled: true },
});

/** The row's trailing count or badge: on the item's right padding, never placed by hand. */
export const sidebarItemSuffixVariants = cva(
  'typography-label-sm text-ws-static-subtle flex shrink-0 items-center tabular-nums',
  {
    variants: {
      onHover: {
        true: cn(
          'opacity-0 transition-opacity duration-(--ws-motion-duration-quick) ease-(--ws-motion-ease-out) motion-reduce:transition-none',
          'group-hover/sidebar-item:opacity-100 group-focus-visible/sidebar-item:opacity-100',
        ),
        false: '',
      },
    },
    defaultVariants: { onHover: false },
  },
);

export const sidebarItemIconVariants = cva('size-ws-10 shrink-0', {
  variants: {
    active: { true: '', false: 'text-ws-static-subtle' },
  },
  defaultVariants: { active: false },
});
