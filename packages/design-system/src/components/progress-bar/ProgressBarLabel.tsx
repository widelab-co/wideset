import * as React from 'react';
import { hasContent } from 'src/logic/helpers';

import { FieldLabel } from '../field-label/FieldLabel';
import { useProgressBarContext } from './ProgressBar.context';
import type { ProgressBarLabelProps } from './ProgressBar.types';

const ProgressBarLabel = ({ ref, id, children, ...props }: ProgressBarLabelProps) => {
  const { registerLabel } = useProgressBarContext();
  const generatedId = React.useId();
  const labelId = id ?? generatedId;
  const isNamed = hasContent(children);

  React.useLayoutEffect(
    () => (isNamed ? registerLabel(labelId) : undefined),
    [isNamed, labelId, registerLabel],
  );

  return (
    <FieldLabel ref={ref} data-slot="progress-bar-label" {...props} id={labelId}>
      {children}
    </FieldLabel>
  );
};
ProgressBarLabel.displayName = 'ProgressBar.Label';

export { ProgressBarLabel };
