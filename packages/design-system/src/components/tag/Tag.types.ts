import type { VariantProps } from 'class-variance-authority';
import type { ComponentProps, FC } from 'react';

import type { IconSource } from '../../types/icon.types';
import type { tagVariants } from './Tag.variants';
import type { TagIcon } from './TagIcon';

export type TagContextValue = {
  size: VariantProps<typeof tagVariants>['size'];
  color: VariantProps<typeof tagVariants>['color'];
};

/** A compact descriptive label with optional icon. */
export type TagProps = {
  /** When true, truncates overflowing text with an ellipsis. */
  truncate?: boolean;
  /** When true, renders the tag as an icon-only variant with equal padding on all sides. */
  iconOnly?: boolean;
} & Omit<ComponentProps<'div'>, 'color'> &
  VariantProps<typeof tagVariants>;

export type TagWithSubComponents = FC<TagProps> & {
  Icon: typeof TagIcon;
};

/** An icon rendered within `Tag`. */
export type TagIconProps = ComponentProps<'div'> & {
  /** Remix icon (`RiCheckLine`), or an element (`<RiCheckLine />`) in a Server Component. */
  icon: IconSource;
};
