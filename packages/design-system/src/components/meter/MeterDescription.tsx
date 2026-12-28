import * as React from 'react';
import { useIsomorphicLayoutEffect } from 'src/hooks/useIsomorphicLayoutEffect';
import { hasContent } from 'src/logic/helpers';

import { HelperText } from '../helper-text/HelperText';
import { useMeterContext } from './Meter.context';
import { meterHelperTextState } from './Meter.logic';
import type { MeterDescriptionProps } from './Meter.types';

const MeterDescription = React.forwardRef<HTMLSpanElement, MeterDescriptionProps>(
  ({ id, children, ...props }, ref) => {
    const context = useMeterContext();
    const { status, registerDescription } = context;
    const descriptionId = id ?? context.descriptionId;
    const hasText = hasContent(children);

    useIsomorphicLayoutEffect(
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
        id={hasText ? descriptionId : id}
      >
        {children}
      </HelperText>
    );
  },
);
MeterDescription.displayName = 'Meter.Description';

export { MeterDescription };
