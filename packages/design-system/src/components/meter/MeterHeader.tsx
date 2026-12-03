import * as React from 'react';
import { cn } from 'src/lib/utils';

import { useMeterContext } from './Meter.context';
import type { MeterHeaderProps } from './Meter.types';

const MeterHeader = React.forwardRef<HTMLDivElement, MeterHeaderProps>(
  ({ className, ...props }, ref) => {
    useMeterContext();

    return (
      <div
        ref={ref}
        data-slot="meter-header"
        className={cn('gap-ws-3 flex items-center justify-between', className)}
        {...props}
      />
    );
  },
);
MeterHeader.displayName = 'Meter.Header';

export { MeterHeader };
