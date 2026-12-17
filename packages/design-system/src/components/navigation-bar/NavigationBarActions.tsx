import { cn } from 'src/lib/utils';

import type { NavigationBarActionsProps } from './NavigationBar.types';

const NavigationBarActions = ({ ref, className, ...props }: NavigationBarActionsProps) => (
  <div
    ref={ref}
    data-slot="navigation-bar-actions"
    className={cn('gap-ws-3 flex items-center', className)}
    {...props}
  />
);

NavigationBarActions.displayName = 'NavigationBar.Actions';

export { NavigationBarActions };
