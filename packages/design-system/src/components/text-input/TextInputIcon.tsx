import { cn } from 'src/lib/utils';

import { Icon } from '../icon/Icon';
import type { TextInputIconProps } from './TextInput.types';

export const TextInputIcon = ({
  ref,
  icon,
  className,
  'data-slot': dataSlot = 'text-input-icon',
}: TextInputIconProps & { 'data-slot'?: string }) => (
  <Icon
    ref={ref}
    icon={icon}
    data-slot={dataSlot}
    aria-hidden="true"
    focusable="false"
    className={cn('size-ws-9', className)}
  />
);

TextInputIcon.displayName = 'TextInput.Icon';
