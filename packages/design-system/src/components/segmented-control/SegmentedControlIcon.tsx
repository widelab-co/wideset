import { Slot } from '@radix-ui/react-slot';
import type { Ref } from 'react';
import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';

import { Icon } from '../icon/Icon';
import type { SegmentedControlIconProps } from './SegmentedControl.types';

const SegmentedControlIcon = ({ icon, className, ref, ...props }: SegmentedControlIconProps) => {
  return (
    <Slot
      ref={ref as Ref<HTMLElement>}
      data-slot="segmented-control-icon"
      aria-hidden="true"
      className={cn('size-ws-9 shrink-0', className)}
      {...omitUndefined(props)}
    >
      <Icon icon={icon} focusable="false" />
    </Slot>
  );
};

SegmentedControlIcon.displayName = 'SegmentedControl.Icon';

export { SegmentedControlIcon };
