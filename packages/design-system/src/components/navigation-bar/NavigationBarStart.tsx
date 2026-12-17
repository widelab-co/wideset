import { cn } from 'src/lib/utils';

import type { NavigationBarStartProps } from './NavigationBar.types';

const NavigationBarStart = ({ ref, className, ...props }: NavigationBarStartProps) => (
  <div
    ref={ref}
    data-slot="navigation-bar-start"
    className={cn('gap-ws-5 flex shrink-0 items-center', className)}
    {...props}
  />
);

NavigationBarStart.displayName = 'NavigationBar.Start';

export { NavigationBarStart };
