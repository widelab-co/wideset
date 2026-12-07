import { cva } from 'class-variance-authority';
import { cn } from 'src/lib/utils';

import { sidebarItemCollapseMotion, sidebarItemFadeMotion } from '../../motion/recipes';

export const sidebarItemVariants = cva(
  cn(
    // text-left: with asChild on a <button> (a collapsible group) the label would centre.
    // The row has one structure in both modes: icon, label, suffix. Collapsed, the rail is as wide
    // as the icon and its padding, so the label has no width left and the row clips the suffix;
    // nothing is unmounted, so nothing jumps while the rail's width travels.
    // One height in both modes: a minimum the padding and the centred content sit inside, so the
    // row never changes size when the sidebar toggles.
    'group/sidebar-item rounded-ws-control-lg gap-ws-5 px-ws-5 py-ws-3 min-h-ws-14 flex w-full cursor-pointer items-center overflow-hidden text-left no-underline',
    // The ring is drawn inset: sidebar items sit flush against the ScrollArea
    // viewport (collapsed rail) or under its scrollbar strip (expanded), so an
    // outer ring would be clipped or covered on the right.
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
      // The padding is the same in both modes, so the icon does not move by a pixel on a toggle.
      collapsed: { true: '', false: '' },
      nested: { true: '', false: '' },
    },
    compoundVariants: [
      // Figma Sidebar Item `Nesting=Level 1`: the child's icon starts under the parent's label
      // (item padding + icon + gap), so the tree reads by indent alone, with no guide line.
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
    enabled: { true: sidebarItemCollapseMotion, false: '' },
  },
  defaultVariants: { enabled: true },
});

/** The row's label: it takes the width the icon and the suffix leave, and fades out collapsed. */
export const sidebarItemLabelVariants = cva('typography-label-strong-sm min-w-0 flex-1 truncate', {
  variants: {
    collapsed: { true: 'opacity-0', false: '' },
    motion: { true: sidebarItemFadeMotion, false: '' },
  },
  defaultVariants: { collapsed: false, motion: true },
});

/** The row's trailing count or badge: on the item's right padding, never placed by hand. */
export const sidebarItemSuffixVariants = cva(
  'typography-label-sm text-ws-static-subtle flex shrink-0 items-center tabular-nums',
  {
    variants: {
      onHover: { true: '', false: '' },
      collapsed: { true: 'opacity-0', false: '' },
      motion: { true: '', false: '' },
    },
    compoundVariants: [
      // A shortcut hint fades in with the row's hover or keyboard focus and keeps its space.
      {
        onHover: true,
        collapsed: false,
        class: cn(
          'opacity-0 transition-opacity duration-(--ws-motion-duration-quick) ease-(--ws-motion-ease-out) motion-reduce:transition-none',
          'group-hover/sidebar-item:opacity-100 group-focus-visible/sidebar-item:opacity-100',
        ),
      },
      // A count or badge fades with the rail, like the label.
      { onHover: false, motion: true, class: sidebarItemFadeMotion },
      { onHover: true, collapsed: true, motion: true, class: sidebarItemFadeMotion },
    ],
    defaultVariants: { onHover: false, collapsed: false, motion: true },
  },
);

export const sidebarItemIconVariants = cva('size-ws-10 shrink-0', {
  variants: {
    active: { true: '', false: 'text-ws-static-subtle' },
  },
  defaultVariants: { active: false },
});
