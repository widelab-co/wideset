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
