import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';

import { Icon } from '../icon/Icon';
import type { TabsIconProps } from './Tabs.types';

const TabsIcon = ({ icon, className, disabled, ...props }: TabsIconProps) => (
  <Icon
    icon={icon}
    aria-hidden="true"
    focusable="false"
    className={cn(
      'size-ws-9',
      disabled ? 'text-ws-static-subtle' : 'text-ws-static-base',
      className,
    )}
    data-slot="tabs-icon"
    {...omitUndefined(props)}
  />
);

TabsIcon.displayName = 'Tabs.Icon';

export { TabsIcon };
