import { RiInformationFill } from '@remixicon/react';
import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';

import { Tooltip } from '../tooltip/Tooltip';
import type { FieldLabelTooltipProps } from './FieldLabel.types';

export const FieldLabelTooltip = ({
  ref,
  children,
  className,
  'aria-label': ariaLabel = 'More information',
  ...props
}: FieldLabelTooltipProps) => (
  <Tooltip>
    <Tooltip.Trigger asChild>
      <button
        ref={ref}
        type="button"
        data-slot="field-label-tooltip"
        aria-label={ariaLabel}
        className={cn(
          'text-ws-static-subtle focus-visible:wds-focus-visible h-ws-11 inline-flex shrink-0 items-center justify-center rounded-full',
          className,
        )}
        {...omitUndefined(props)}
      >
        <RiInformationFill aria-hidden="true" focusable="false" className="h-ws-9 w-ws-9" />
      </button>
    </Tooltip.Trigger>
    <Tooltip.Content>{children}</Tooltip.Content>
  </Tooltip>
);

FieldLabelTooltip.displayName = 'FieldLabel.Tooltip';
