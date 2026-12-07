import { cva } from 'class-variance-authority';
import { cn } from 'src/lib/utils';

/**
 * The scroll container. It takes the width it is given (`w-full`: a scroll container has no
 * width of its own to shrink to, so in a centring flex parent it would collapse). Its background
 * is the grid's surface: rows inherit it, and frozen cells repaint it so nothing shows through
 * them while the grid scrolls. `isolate` keeps the sticky layers' z-index inside the grid.
 */
export const SPREADSHEET_CLASS = 'bg-ws-static-container isolate w-full ws-scrollbar overflow-auto';

/**
 * `table-fixed` + `w-full`: columns keep the widths set on their column headers, a column
 * without one takes the rest, and the table grows past the container (and scrolls) when the
 * widths add up to more.
 */
export const SPREADSHEET_TABLE_CLASS =
  'w-full table-fixed border-separate border-spacing-0 bg-inherit tabular-nums';

const CLEAR_TINT = cn(
  '[--spreadsheet-tint:var(--ws-dynamic-fill-secondary-alpha-default)]',
  'hover:[--spreadsheet-tint:var(--ws-dynamic-fill-secondary-alpha-hover)]',
  'active:[--spreadsheet-tint:var(--ws-dynamic-fill-secondary-alpha-pressed)]',
);

export const spreadsheetCellVariants = cva(
  cn(
    'typography-body-sm text-ws-static-base truncate align-middle',
    'border-ws-static-subtle border-r border-b first:border-l [thead>tr:first-child>&]:border-t',
    'bg-(--spreadsheet-tint)',
    'data-sticky:z-ws-mask data-sticky:sticky data-sticky:bg-inherit data-sticky:bg-[linear-gradient(var(--spreadsheet-tint),var(--spreadsheet-tint))]',
    'aria-selected:[--spreadsheet-tint:var(--ws-dynamic-fill-primary-alpha-strong-default)]',
    'aria-selected:hover:[--spreadsheet-tint:var(--ws-dynamic-fill-primary-alpha-strong-hover)]',
    'aria-selected:active:[--spreadsheet-tint:var(--ws-dynamic-fill-primary-alpha-strong-pressed)]',
    'outline-ws-dynamic-primary-strong-default focus-visible:outline-2 focus-visible:-outline-offset-2',
  ),
  {
    variants: {
      size: {
        sm: 'h-ws-14 px-ws-5',
        md: 'h-ws-16 px-ws-7',
      },
      part: {
        cell: CLEAR_TINT,
        columnHeader: cn(
          '[--spreadsheet-tint:var(--ws-dynamic-fill-tertiary-alpha-strong-default)]',
          'hover:[--spreadsheet-tint:var(--ws-dynamic-fill-tertiary-alpha-strong-hover)]',
          'active:[--spreadsheet-tint:var(--ws-dynamic-fill-tertiary-alpha-strong-pressed)]',
        ),
        rowHeader: cn(CLEAR_TINT, 'text-ws-static-subtle'),
      },
      align: {
        left: 'text-left',
        center: 'text-center',
        right: 'text-right',
      },
    },
    defaultVariants: {
      size: 'sm',
      part: 'cell',
      align: 'left',
    },
  },
);

/** The row a cell lays out mixed content in: Figma's auto layout, centred, 4px apart. */
export const spreadsheetCellContentVariants = cva('gap-ws-3 flex min-w-0 items-center', {
  variants: {
    align: {
      left: 'justify-start',
      center: 'justify-center',
      right: 'justify-end',
    },
  },
  defaultVariants: {
    align: 'left',
  },
});
