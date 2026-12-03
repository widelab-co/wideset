import * as React from 'react';
import { hasContent } from 'src/logic/helpers';

import { HelperText } from '../helper-text/HelperText';
import { useMeterContext } from './Meter.context';
import { meterHelperTextState } from './Meter.logic';
import type { MeterDescriptionProps } from './Meter.types';

const MeterDescription = React.forwardRef<HTMLSpanElement, MeterDescriptionProps>(
  ({ id, children, ...props }, ref) => {
    const { status, registerDescription } = useMeterContext();
    const generatedId = React.useId();
    const descriptionId = id ?? generatedId;
    const hasText = hasContent(children);

    React.useLayoutEffect(
      () => (hasText ? registerDescription(descriptionId) : undefined),
      [hasText, descriptionId, registerDescription],
    );

    return (
      <HelperText
        ref={ref}
        data-slot="meter-description"
        role={undefined}
        {...props}
        state={meterHelperTextState[status]}
        showIcon={status !== 'neutral'}
        id={descriptionId}
      >
        {children}
      </HelperText>
    );
  },
);
MeterDescription.displayName = 'Meter.Description';

export { MeterDescription };
