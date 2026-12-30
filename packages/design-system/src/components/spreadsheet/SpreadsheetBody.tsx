import { cn } from 'src/lib/utils';

import type { SpreadsheetBodyProps } from './Spreadsheet.types';

export const SpreadsheetBody = ({ ref, className, ...props }: SpreadsheetBodyProps) => (
  <tbody
    ref={ref}
    data-slot="spreadsheet-body"
    {...props}
    className={cn('bg-inherit', className)}
  />
);

SpreadsheetBody.displayName = 'Spreadsheet.Body';
