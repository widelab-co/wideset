---
name: Pagination
import: import { Pagination } from '@wideset/react'
group: navigation
status: stable
parts:
  [
    Pagination,
    PaginationNumbers,
    PaginationOverflow,
    PaginationRowsPerPage,
    PaginationPages,
    PaginationLink,
    PaginationPrevious,
    PaginationNext,
    PaginationEllipsis,
    PaginationPageMenu,
    PaginationMenuItem,
  ]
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

When each page has its own URL, compose links instead of `Numbers`. `getPaginationRange` gives the
same pages and ellipses; pass your router's link with `asChild` and let the part supply the label.
The URL can hold any value, so turn it into a page that exists with `clampPage` before building a
link:

```tsx
const page = clampPage(Number(searchParams.get('page')), 20);

<Pagination activePage={page} pagesCount={20}>
  <Pagination.Pages>
    <Pagination.Previous asChild>
      <Link href={`?page=${page - 1}`} />
    </Pagination.Previous>
    {getPaginationRange(page, 20).map((item) =>
      item.type === 'page' ? (
        <Pagination.Link key={item.page} page={item.page} asChild>
          <Link href={`?page=${item.page}`} />
        </Pagination.Link>
      ) : (
        <Pagination.Ellipsis key={item.key} pages={item.pages}>
          {item.pages.map((hidden) => (
            <Pagination.MenuItem key={hidden} page={hidden} asChild>
              <Link href={`?page=${hidden}`} />
            </Pagination.MenuItem>
          ))}
        </Pagination.Ellipsis>
      ),
    )}
    <Pagination.Next asChild>
      <Link href={`?page=${page + 1}`} />
    </Pagination.Next>
  </Pagination.Pages>
</Pagination>;
```

With `type="overflow"`, `Pagination.PageMenu` takes the place of the page links:

```tsx
<Pagination type="overflow" activePage={page} pagesCount={20}>
  <Pagination.Pages>
    <Pagination.Previous asChild>…</Pagination.Previous>
    <Pagination.PageMenu>
      {pages.map((p) => (
        <Pagination.MenuItem key={p} page={p} asChild>
          <Link href={`?page=${p}`} />
        </Pagination.MenuItem>
      ))}
    </Pagination.PageMenu>
    <Pagination.Next asChild>…</Pagination.Next>
  </Pagination.Pages>
</Pagination>
```

## Choosing props

| Prop                 | Value               | Use for                                                                 |
| -------------------- | ------------------- | ----------------------------------------------------------------------- |
| `type`               | `numbers` (default) | Page buttons plus an ellipsis menu; jump to a nearby page in one click. |
|                      | `overflow`          | Prev, page select, Next; constant width for long sets and narrow bars.  |
| `maxVisiblePages`    | number (default 7)  | How many numbered buttons `numbers` shows before folding into ellipses. |
| `rowsPerPageOptions` | `number[]`          | Shows the rows-per-page select. Default `false` hides it.               |
| `pagesCount`         | 0 or number ≥ 1     | Total pages. Use 0 for empty results to hide Pagination. Defaults to 1. |

State: `activePage` + `onChangeActivePage` (controlled) or `defaultActivePage`; rows per page:
`itemsPerPage` + `onChangeItemsPerPage` or `defaultItemsPerPage` (default 10).

## States

- First page disables Prev; last page disables Next.
- When there are pages, `activePage` is clamped to `1…pagesCount` and rounded down to a whole
  page; a value that is not a number shows page 1.
- At zero pages, Pagination renders nothing, the rows-per-page selector included.

## Content

- Visible strings default to English: `rowsPerPageLabel` ("Rows per page"), `prevLabel`,
  `nextLabel`, `ofLabel`. Translate them through these props.
- Screen-reader strings: `navigationAriaLabel`, `prevPageAriaLabel`, `nextPageAriaLabel`,
  `selectPageAriaLabel(from, to)`. Translate them too.

## Accessibility

- The root is a `nav` landmark labelled by `navigationAriaLabel`; give it a specific label when
  a page has more than one ("Invoices pages").
- The current page carries `aria-current="page"`; arrow buttons have their own names.
- Page links are real links: users can open a page in a new tab and crawlers can follow them. The
  link ellipsis and `PageMenu` are menus of links.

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

## API

Full props: `https://wideset.co/components/pagination.md` · Types:
`packages/design-system/src/components/pagination/Pagination.types.ts`
