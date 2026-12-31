import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';

import { useFieldLabelContext } from './FieldLabel.context';
import type { FieldLabelRequiredIndicatorProps } from './FieldLabel.types';

export const FieldLabelRequiredIndicator = ({
  ref,
  className,
  children = '*',
  ...props
}: FieldLabelRequiredIndicatorProps) => {
  const { required } = useFieldLabelContext();
  if (!required) return null;

  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-slot="field-label-required-indicator"
      className={cn('text-ws-semantic-negative typography-label-sm shrink-0', className)}
      {...omitUndefined(props)}
    >
      {children}
    </span>
  );
};

FieldLabelRequiredIndicator.displayName = 'FieldLabel.RequiredIndicator';
