import { cn } from 'src/lib/utils';

import type { GroupProps } from './Avatar.types';
import { groupVariants } from './Avatar.variants';
import {
  AvatarGroupContext,
  AvatarGroupHuesContext,
  createAvatarGroupHues,
} from './AvatarGroup.context';

/**
 * Lays avatars out in a row or a grid, and gives each one a distinct colour.
 * Place `Avatar.More` last for an overflow badge.
 */
const AvatarGroup = ({
  size = 'md',
  shape = 'round',
  layout = 'row',
  color,
  className,
  children,
  ...props
}: GroupProps) => (
  <AvatarGroupContext.Provider value={{ size, shape, color, layout }}>
    <AvatarGroupHuesContext.Provider value={createAvatarGroupHues()}>
      <div
        data-slot="avatar-group"
        className={cn('w-full', groupVariants({ size, layout, className }))}
        {...props}
      >
        {children}
      </div>
    </AvatarGroupHuesContext.Provider>
  </AvatarGroupContext.Provider>
);

AvatarGroup.displayName = 'Avatar.Group';

export { AvatarGroup };
