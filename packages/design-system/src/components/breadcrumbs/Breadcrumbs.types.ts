import type { MotionProps } from '../../motion/Motion.types';
import type { BreadcrumbsDivider } from './BreadcrumbsDivider';
import type { BreadcrumbsItem } from './BreadcrumbsItem';

/** Navigation showing the current location in a hierarchy. */
export type BreadcrumbsProps = React.HTMLAttributes<HTMLElement> &
  React.RefAttributes<HTMLElement> & {
    /** The separator rendered automatically between items. Omit to place `Breadcrumbs.Divider` manually. */
    separator?: 'slash' | 'arrow';
  };

/** An individual item within `Breadcrumbs`. A component of your own renders one item: when the last child returns several, all of them are marked as the current page. The current page can't be clicked unless it is inside a popup trigger, such as `DropdownMenu.Trigger asChild`, or has `aria-disabled={false}`. */
export type BreadcrumbsItemProps = React.ComponentProps<'button'> &
  MotionProps & {
    /** Merges props onto the child element instead of rendering a `<button>`. */
    asChild?: boolean;
  };

/** A separator between neighboring items. */
export type BreadcrumbsDividerProps = React.ComponentProps<'div'> & {
  /** Predefined separator icon to render. Ignored when `children` are provided. */
  separator?: BreadcrumbsProps['separator'];
};

export type BreadcrumbsWithSubComponents = React.FC<BreadcrumbsProps> & {
  Item: typeof BreadcrumbsItem;
  Divider: typeof BreadcrumbsDivider;
};
