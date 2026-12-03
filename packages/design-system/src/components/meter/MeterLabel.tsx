import * as React from 'react';
import { hasContent } from 'src/logic/helpers';

import { FieldLabel } from '../field-label/FieldLabel';
import { useMeterContext } from './Meter.context';
import type { MeterLabelProps } from './Meter.types';

const MeterLabel = React.forwardRef<HTMLLabelElement, MeterLabelProps>(
  ({ id, children, ...props }, ref) => {
    const { registerLabel } = useMeterContext();
    const generatedId = React.useId();
    const labelId = id ?? generatedId;
    const isNamed = hasContent(children);

    React.useLayoutEffect(
      () => (isNamed ? registerLabel(labelId) : undefined),
      [isNamed, labelId, registerLabel],
    );

    return (
      <FieldLabel ref={ref} data-slot="meter-label" {...props} id={labelId}>
        {children}
      </FieldLabel>
    );
  },
);
MeterLabel.displayName = 'Meter.Label';

export { MeterLabel };
