import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';

import { Icon } from '../icon/Icon';
import type { ThumbnailIconProps } from './Thumbnail.types';
import { thumbnailIconVariants } from './Thumbnail.variants';
import { useThumbnailContext } from './ThumbnailContext';

export const ThumbnailIcon = ({ ref, size, icon, className, ...props }: ThumbnailIconProps) => {
  const context = useThumbnailContext();

  return (
    <Icon
      icon={icon}
      ref={ref}
      data-slot="thumbnail-icon"
      aria-hidden="true"
      focusable="false"
      className={cn(thumbnailIconVariants({ size: size || context?.size || 'md' }), className)}
      {...omitUndefined(props)}
    />
  );
};

ThumbnailIcon.displayName = 'Thumbnail.Icon';
