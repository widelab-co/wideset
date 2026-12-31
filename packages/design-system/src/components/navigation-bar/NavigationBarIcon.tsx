import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';

import { Icon } from '../icon/Icon';
import { useNavigationBarItemContext } from './NavigationBar.context';
import type { NavigationBarIconProps } from './NavigationBar.types';
import { navigationBarIconVariants } from './NavigationBar.variants';

const NavigationBarIcon = ({ icon, className, ...props }: NavigationBarIconProps) => {
  const { active } = useNavigationBarItemContext();

  return (
    <Icon
      icon={icon}
      aria-hidden="true"
      focusable="false"
      data-slot="navigation-bar-icon"
      className={cn(navigationBarIconVariants({ active }), className)}
      {...omitUndefined(props)}
    />
  );
};

NavigationBarIcon.displayName = 'NavigationBar.Icon';

export { NavigationBarIcon };
