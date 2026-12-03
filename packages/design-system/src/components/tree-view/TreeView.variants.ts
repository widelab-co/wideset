import { cva } from 'class-variance-authority';
import { cn } from 'src/lib/utils';

import { hoverTintMotion } from '../../motion/recipes';

/**
 * The focused item also holds its group, so the ring goes on its own row only, through any
 * wrapper. Inset, since rows sit flush with a scroll area. Written out in full: Tailwind reads
 * classes from the source text.
 */
export const treeViewItemVariants = cva(
  cn(
    'outline-none',
    '[&:focus-visible_[data-tree-view-row]:not(:focus-visible_[role=group]_*)]:wds-focus-visible',
    '[&:focus-visible_[data-tree-view-row]:not(:focus-visible_[role=group]_*)]:-outline-offset-2',
    '[&:focus-visible_[data-tree-view-row]:not(:focus-visible_[role=group]_*)]:outline-ws-dynamic-primary-strong-default',
  ),
);

/** The list keeps the focus only when it has no item to hand it to (an empty or filtered tree). */
export const treeViewRootClassName = cn(
  'flex flex-col outline-none',
  'focus-visible:wds-focus-visible focus-visible:outline-ws-dynamic-primary-strong-default focus-visible:-outline-offset-2 focus-visible:outline-solid',
);

export const treeViewRowVariants = cva(
  cn(
    'gap-ws-3 px-ws-5 h-ws-13 rounded-ws-control-lg typography-label-sm flex w-full cursor-pointer items-center text-left select-none',
    'hover:not-data-disabled:bg-ws-dynamic-tertiary-alpha-strong-default hover:not-data-disabled:text-ws-static-strong',
    'active:not-data-disabled:bg-ws-dynamic-tertiary-alpha-strong-pressed',
    'data-disabled:text-ws-dynamic-secondary-disabled data-disabled:cursor-default',
  ),
  {
    variants: {
      selected: {
        true: 'bg-ws-dynamic-tertiary-alpha-strong-default text-ws-static-strong',
        false: '',
      },
      branch: { true: 'text-ws-static-base', false: 'text-ws-static-strong' },
      motion: { true: hoverTintMotion, false: '' },
    },
    defaultVariants: { selected: false, branch: false, motion: true },
  },
);

export const treeViewQuietPartClassName =
  'text-ws-static-subtle in-data-disabled:text-ws-dynamic-secondary-disabled';

export const treeViewChevronVariants = cva(cn('size-ws-9 shrink-0', treeViewQuietPartClassName), {
  variants: {
    expanded: { true: 'rotate-90', false: '' },
    motion: {
      true: 'transition-transform duration-(--ws-motion-duration-fast) ease-(--ws-motion-ease-smooth-out)',
      false: '',
    },
  },
  defaultVariants: { expanded: false, motion: true },
});

// The padding gives back the guide line's 1px, so a child's chevron sits under its parent's icon.
export const treeViewGroupVariants = cva(
  'ml-ws-9 border-ws-static-subtle border-l pl-[calc(var(--spacing-ws-3)-1px)]',
);
