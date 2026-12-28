import * as React from 'react';
import { useIsomorphicLayoutEffect } from 'src/hooks/useIsomorphicLayoutEffect';
import { hasContent } from 'src/logic/helpers';

import { FieldLabel } from '../field-label/FieldLabel';
import { useMeterContext } from './Meter.context';
import type { MeterLabelProps } from './Meter.types';

const MeterLabel = React.forwardRef<HTMLLabelElement, MeterLabelProps>(
  ({ id, children, ...props }, ref) => {
    const context = useMeterContext();
    const { registerLabel } = context;
    const labelId = id ?? context.labelId;
    const isNamed = hasContent(children);

    useIsomorphicLayoutEffect(
      () => (isNamed ? registerLabel(labelId) : undefined),
      [isNamed, labelId, registerLabel],
    );

    return (
      <FieldLabel ref={ref} data-slot="meter-label" {...props} id={isNamed ? labelId : id}>
        {children}
      </FieldLabel>
    );
  },
);
MeterLabel.displayName = 'Meter.Label';

export { MeterLabel };
