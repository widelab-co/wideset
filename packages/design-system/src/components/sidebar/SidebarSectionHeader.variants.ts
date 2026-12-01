import { cva } from 'class-variance-authority';
import { cn } from 'src/lib/utils';

import { insetFocus } from './SidebarGroup.variants';

// The row owns its height. The collapsible variant's button supplies its own padding.
export const sidebarSectionHeaderVariants = cva('flex min-w-0 items-end contain-inline-size', {
  variants: {
    collapsible: { true: 'h-ws-18', false: 'h-ws-16 px-ws-5 py-ws-3' },
  },
});

/** The whole header is the toggle, with the chevron following the title in its colour. */
export const sidebarSectionHeaderToggleVariants = cva(
  cn(
    'rounded-ws-control-lg p-ws-5 gap-ws-3 flex w-full min-w-0 cursor-pointer items-center text-left',
    'text-ws-static-subtle hover:text-ws-static-strong',
    insetFocus,
  ),
  {
    variants: {
      collapsed: { true: 'justify-center', false: '' },
    },
    defaultVariants: { collapsed: false },
  },
);
