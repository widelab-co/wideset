import { forwardRef } from 'react';
import { cn } from 'src/lib/utils';

import { Icon } from '../icon/Icon';
import { useTagContext } from './Tag.context';
import type { TagIconProps } from './Tag.types';
import { iconVariants } from './Tag.variants';

const TagIcon = forwardRef<HTMLDivElement, TagIconProps>(({ className, icon, ...props }, ref) => {
  const { size, color } = useTagContext();

  return (
    <div ref={ref} data-slot="tag-icon" {...props}>
      <Icon
        icon={icon}
        aria-hidden="true"
        focusable="false"
        className={cn(iconVariants({ size, color }), className)}
      />
    </div>
  );
});

TagIcon.displayName = 'Tag.Icon';

export { TagIcon };
