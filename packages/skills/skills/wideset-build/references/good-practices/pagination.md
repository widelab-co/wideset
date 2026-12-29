# Pagination

## When to use

- Below a `Table` or a result list whose data is fetched or sliced per page.
- When users need to reach a specific page or change how many rows a page shows.

## When not to use

- Steps of a flow that must be done in order → `ProgressStepper`.
- Switching between sections of a page → `Tabs`.
- At most one page of results and no need for a rows-per-page selector.

## Do / Don't

- Do reset to page 1 in `onChangeItemsPerPage`; Pagination does not do it for you.
- Do recompute `pagesCount` when the page size or the data changes.
- Do pass `pagesCount={0}` when there are no results, and show your own empty state.
- Don't put `Pagination.Numbers` and `Pagination.Overflow` in the same bar.
- Do use page links when the page lives in the URL; derive `activePage` from that URL with
  `clampPage`, and build every link from that page.
- Don't put `Pagination.Pages` next to `Numbers` or `Overflow`: it replaces them.

## Gotchas

- Callbacks are `onChangeActivePage` and `onChangeItemsPerPage`, not `onValueChange` or
  `onPageChange`, and they receive numbers.
- `Pagination.RowsPerPage` renders nothing unless `rowsPerPageOptions` is set on the root or
  `options` on the part.
- Pagination does not slice data; it only reports the page. Fetch or slice yourself.
- Parts throw outside `<Pagination>`; `Link` and `MenuItem` also throw outside `Pagination.Pages`.
- Page links navigate; they do not call `onChangeActivePage`.
- The link parts render the page number, arrow or label themselves: give the router link only
  `href`, no children. In a Server Component use the named exports (`PaginationLink`, …), not `Pagination.Link`.
