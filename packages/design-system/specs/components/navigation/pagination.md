---
name: Pagination
import: import { Pagination } from '@wideset/react'
group: navigation
status: stable
parts: [Pagination, PaginationNumbers, PaginationOverflow, PaginationRowsPerPage]
related: [Table]
docs: https://wideset.co/components/pagination
storybook: components-pagination--default
---

# Pagination

> Move through a collection that is already split into pages, one page at a time.

## When to use

- Below a `Table` or a result list whose data is fetched or sliced per page.
- When users need to reach a specific page or change how many rows a page shows.

## When not to use

- Steps of a flow that must be done in order → `ProgressStepper`.
- Switching between sections of a page → `Tabs`.
- At most one page of results and no need for a rows-per-page selector.

## Anatomy

Usually one element; the root renders the controls for you:

```tsx
<Pagination
  pagesCount={20}
  activePage={page}
  onChangeActivePage={setPage}
  rowsPerPageOptions={[10, 25, 50]}
  itemsPerPage={perPage}
  onChangeItemsPerPage={(next) => {
    setPerPage(next);
    setPage(1);
  }}
/>
```

Compose only to reorder or restyle the pieces; pick `Numbers` or `Overflow`, never both:

```tsx
<Pagination pagesCount={20} rowsPerPageOptions={[10, 25, 50]}>
  <Pagination.RowsPerPage />
  <Pagination.Numbers />
</Pagination>
```

## Choosing props

| Prop                 | Value                      | Use for                                                                 |
| -------------------- | -------------------------- | ----------------------------------------------------------------------- |
| `type`               | `numbers` (default)        | Page buttons plus an ellipsis menu; jump to a nearby page in one click. |
|                      | `overflow`                 | Prev, page select, Next; constant width for long sets and narrow bars.  |
| `maxVisiblePages`    | number (default 7)         | How many numbered buttons `numbers` shows before folding into ellipses. |
| `rowsPerPageOptions` | `number[]`                 | Shows the rows-per-page select. Default `false` hides it.               |
| `pagesCount`         | 0 or number ≥ 1            | Total pages. Use 0 for empty results. Defaults to 1.                    |
| `getPageHref`        | `(page: number) => string` | Use native browser navigation when each page has its own URL.           |

For in-place pagination, use `activePage` + `onChangeActivePage` or `defaultActivePage`.
For rows per page, use `itemsPerPage` + `onChangeItemsPerPage` or `defaultItemsPerPage` (default 10).

## States

- First page disables Prev; last page disables Next.
- When there are pages, out-of-range pages are clamped to `1…pagesCount`.
- At zero pages, the page controls are hidden. The rows-per-page selector stays visible when configured.

## Content

- Visible strings default to English: `rowsPerPageLabel` ("Rows per page"), `prevLabel`,
  `nextLabel`, `ofLabel`. Translate them through these props.
- Screen-reader strings: `navigationAriaLabel`, `prevPageAriaLabel`, `nextPageAriaLabel`,
  `selectPageAriaLabel(from, to)`. Translate them too.

## Accessibility

- The root is a `nav` landmark labelled by `navigationAriaLabel`; give it a specific label when
  a page has more than one ("Invoices pages").
- The current numbered page carries `aria-current="page"`. Previous and next controls have their own names.
- With `getPageHref`, numbered pages and available previous and next controls render as links.

## Do / Don't

- Do reset to page 1 in `onChangeItemsPerPage`; Pagination does not do it for you.
- Do recompute `pagesCount` when the page size or the data changes.
- Do pass `pagesCount={0}` when there are no results and users should still be able to change the page size.
- Do use `getPageHref` when each page has its own URL. Derive `activePage` from that URL.
- Don't put `Pagination.Numbers` and `Pagination.Overflow` in the same bar.

```tsx
<Pagination pagesCount={12} activePage={pageFromUrl} getPageHref={(page) => `?page=${page}`} />
```

## Gotchas

- Callbacks are `onChangeActivePage` and `onChangeItemsPerPage`, not `onValueChange` or
  `onPageChange`, and they receive numbers.
- `Pagination.RowsPerPage` renders nothing unless `rowsPerPageOptions` is set on the root or
  `options` on the part.
- Pagination does not slice data; it only reports the page. Fetch or slice yourself.
- Parts throw outside `<Pagination>`.
- `getPageHref` enables native browser navigation, including from the page dropdowns, and skips
  `onChangeActivePage`. For client-side routing with button controls, omit `getPageHref` and
  navigate from `onChangeActivePage`.

## API

Full props: `https://wideset.co/components/pagination.md` · Types:
`packages/design-system/src/components/pagination/Pagination.types.ts`
