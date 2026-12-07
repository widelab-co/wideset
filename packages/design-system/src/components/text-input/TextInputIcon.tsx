import { cn } from 'src/lib/utils';

import type { TextInputIconProps } from './TextInput.types';

export const TextInputIcon = ({
  icon: Icon,
  className,
  'data-slot': dataSlot = 'text-input-icon',
}: TextInputIconProps & { 'data-slot'?: string }) => (
  <Icon
    data-slot={dataSlot}
    aria-hidden="true"
    focusable="false"
    className={cn('size-ws-9', className)}
  />
);

TextInputIcon.displayName = 'TextInput.Icon';
