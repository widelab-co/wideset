import { cn } from 'src/lib/utils';

import type { CountProps } from './Count.types';
import { countVariants } from './Count.variants';

const Count = ({ ref, children, className, contained, ...props }: CountProps) => (
  <span
    ref={ref}
    data-slot="count"
    className={cn(countVariants({ contained }), className)}
    {...props}
  >
    {children}
  </span>
);

Count.displayName = 'Count';

export { Count };
