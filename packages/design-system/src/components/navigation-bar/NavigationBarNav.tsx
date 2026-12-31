import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';

import type { NavigationBarNavProps } from './NavigationBar.types';

const NavigationBarNav = ({ ref, className, ...props }: NavigationBarNavProps) => (
  <nav
    ref={ref}
    data-slot="navigation-bar-nav"
    aria-label="Main"
    className={cn('gap-ws-3 flex min-w-0 items-center', className)}
    {...omitUndefined(props)}
  />
);

NavigationBarNav.displayName = 'NavigationBar.Nav';

export { NavigationBarNav };
