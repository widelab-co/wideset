import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';

import { useSpreadsheetContext } from './Spreadsheet.context';
import { useSpreadsheetCell } from './Spreadsheet.hooks';
import { cellContent } from './Spreadsheet.logic';
import type { SpreadsheetRowHeaderProps } from './Spreadsheet.types';
import { spreadsheetCellVariants } from './Spreadsheet.variants';

/** Figma (Clients screen): the row number column, a Text cell centred in Static/Text/Subtle. */
export const SpreadsheetRowHeader = ({
  ref,
  align = 'center',
  className,
  children,
  ...props
}: SpreadsheetRowHeaderProps) => {
  const { size } = useSpreadsheetContext();
  const cell = useSpreadsheetCell();
  const { content } = cellContent(children, align);

  return (
    <th
      ref={ref}
      scope="row"
      data-slot="spreadsheet-row-header"
      {...omitUndefined(props)}
      {...cell}
      className={cn(spreadsheetCellVariants({ size, align, part: 'rowHeader' }), className)}
    >
      {content}
    </th>
  );
};

SpreadsheetRowHeader.displayName = 'Spreadsheet.RowHeader';
