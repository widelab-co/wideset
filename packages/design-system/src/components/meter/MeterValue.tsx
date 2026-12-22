import * as React from 'react';
import { cn } from 'src/lib/utils';

import { useMeterContext } from './Meter.context';
import type { MeterValueProps } from './Meter.types';

const MeterValue = React.forwardRef<HTMLSpanElement, MeterValueProps>(
  ({ formatValue, children, className, ...props }, ref) => {
    const { value, max, percent, type } = useMeterContext();
    const isDefault = children == null && !formatValue;

    return (
      <span
        ref={ref}
        data-slot="meter-value"
        className={cn(
          'typography-label-sm text-ws-static-subtle tabular-nums',
          type === 'circle' && isDefault && 'min-w-ws-14 text-end',
          className,
        )}
        {...props}
      >
        {children ?? (formatValue ? formatValue(value, max) : `${percent}%`)}
      </span>
    );
  },
);
MeterValue.displayName = 'Meter.Value';

export { MeterValue };
