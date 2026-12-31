import { type Ref, useId } from 'react';
import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';

import type { MoreProps } from './Avatar.types';
import { groupItemVariants, moreVariants } from './Avatar.variants';
import { avatarOrderStyle, useAvatarGroupContext, useAvatarGroupHues } from './AvatarGroup.context';

/**
 * Trailing slot in an `Avatar.Group` — an overflow badge, or an action. Inherits
 * `size` and `shape` from the group. Inert without an `onClick`.
 */
const AvatarMore = ({
  ref,
  size,
  shape,
  className,
  children,
  onClick,
  style,
  ...props
}: MoreProps) => {
  const context = useAvatarGroupContext();
  const id = useId();
  const order = useAvatarGroupHues()?.order(id);
  const orderedStyle = order === undefined ? style : { ...style, ...avatarOrderStyle(order) };

  const styles = cn(
    onClick
      ? [
          'focus-visible:wds-focus-visible focus-visible:outline-ws-dynamic-primary-strong-default cursor-pointer',
          'hover:bg-ws-dynamic-secondary-alpha-strong-hover',
          'active:bg-ws-dynamic-secondary-alpha-strong-pressed',
        ].join(' ')
      : 'cursor-default',
    groupItemVariants({ layout: context?.layout }),
    moreVariants({
      size: size || context?.size,
      shape: shape || context?.shape,
      className,
    }),
  );

  if (!onClick) {
    return (
      <span
        ref={ref as Ref<HTMLSpanElement>}
        data-slot="avatar-more"
        className={styles}
        style={orderedStyle}
        {...props}
      >
        {children}
      </span>
    );
  }

  return (
    <button
      ref={ref as Ref<HTMLButtonElement>}
      data-slot="avatar-more"
      className={styles}
      style={orderedStyle}
      onClick={onClick}
      type="button"
      {...omitUndefined(props)}
    >
      {children}
    </button>
  );
};

AvatarMore.displayName = 'Avatar.More';

export { AvatarMore };
