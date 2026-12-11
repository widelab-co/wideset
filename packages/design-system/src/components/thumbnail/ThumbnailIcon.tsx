import { forwardRef } from 'react';
import { cn } from 'src/lib/utils';

import { Icon } from '../icon/Icon';
import type { ThumbnailIconProps } from './Thumbnail.types';
import { thumbnailIconVariants } from './Thumbnail.variants';
import { useThumbnailContext } from './ThumbnailContext';

export const ThumbnailIcon = forwardRef<SVGSVGElement, ThumbnailIconProps>(
  ({ size, icon, className, ...props }, ref) => {
    const context = useThumbnailContext();

    return (
      <Icon
        icon={icon}
        ref={ref}
        data-slot="thumbnail-icon"
        aria-hidden="true"
        focusable="false"
        className={cn(thumbnailIconVariants({ size: size || context?.size || 'md' }), className)}
        {...props}
      />
    );
  },
);

ThumbnailIcon.displayName = 'Thumbnail.Icon';
