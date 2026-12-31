import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';

import { Icon } from '../icon/Icon';
import type { SpreadsheetColumnHeaderIconProps } from './Spreadsheet.types';

/** Figma: 14px (Size/8) in Static/Text/Subtle. */
export const SpreadsheetColumnHeaderIcon = ({
  ref,
  icon,
  className,
  ...props
}: SpreadsheetColumnHeaderIconProps) => (
  <Icon
    icon={icon}
    ref={ref}
    aria-hidden="true"
    focusable="false"
    className={cn('size-ws-8 text-ws-static-subtle shrink-0', className)}
    data-slot="spreadsheet-column-header-icon"
    {...omitUndefined(props)}
  />
);

SpreadsheetColumnHeaderIcon.displayName = 'Spreadsheet.ColumnHeaderIcon';
