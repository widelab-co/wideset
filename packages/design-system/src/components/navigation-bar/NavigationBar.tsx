import { cn } from 'src/lib/utils';

import type { NavigationBarProps, NavigationBarWithSubComponents } from './NavigationBar.types';
import { navigationBarVariants } from './NavigationBar.variants';
import { NavigationBarActions } from './NavigationBarActions';
import { NavigationBarEnd } from './NavigationBarEnd';
import { NavigationBarIcon } from './NavigationBarIcon';
import { NavigationBarItem } from './NavigationBarItem';
import { NavigationBarLabel } from './NavigationBarLabel';
import { NavigationBarNav } from './NavigationBarNav';
import { NavigationBarStart } from './NavigationBarStart';

const NavigationBar = (({ ref, divider = true, className, ...props }: NavigationBarProps) => (
  <header
    ref={ref}
    data-slot="navigation-bar"
    className={cn(navigationBarVariants({ divider }), className)}
    {...props}
  />
)) as NavigationBarWithSubComponents;

NavigationBar.displayName = 'NavigationBar';
NavigationBar.Start = NavigationBarStart;
NavigationBar.Nav = NavigationBarNav;
NavigationBar.Item = NavigationBarItem;
NavigationBar.Icon = NavigationBarIcon;
NavigationBar.Label = NavigationBarLabel;
NavigationBar.End = NavigationBarEnd;
NavigationBar.Actions = NavigationBarActions;

export { NavigationBar };
