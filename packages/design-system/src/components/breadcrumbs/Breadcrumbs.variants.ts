import { cva } from 'class-variance-authority';
import { cn } from 'src/lib/utils';

import { hoverTintMotion } from '../../motion/recipes';

/**
 * The list item around a divider is invisible, which takes it out of the accessibility tree so it
 * is not counted as a crumb. The divider makes itself visible again.
 */
export const breadcrumbsListClassName = cn(
  'group gap-ws-3 m-0 flex list-none flex-nowrap items-center p-0',
  '[&>li:has(>[data-slot=breadcrumbs-divider])]:invisible',
);

export const breadcrumbsDividerVariants = cva(
  cn(
    'typography-label-strong-sm h-ws-forms-sm min-h-ws-forms-sm visible flex items-center justify-center text-(--ws-static-stroke-strong)',
  ),
  {
    variants: {
      separator: {
        arrow: 'text-ws-static-subtle w-ws-7',
        slash: 'w-ws-4',
      },
    },
    defaultVariants: {
      separator: undefined,
    },
  },
);

/**
 * Text sits 2px further in than icons and other elements. Text can be a bare text node, which no
 * class reaches, so the item carries the inset and every element child takes it back.
 */
export const breadcrumbsItemLabelInsetClassName = 'gap-ws-5 px-ws-6 [:where(&>*)]:-mx-ws-2';

export const breadcrumbsItemMotionVariants = cva('', {
  variants: {
    enabled: { true: hoverTintMotion, false: '' },
  },
  defaultVariants: { enabled: true },
});
