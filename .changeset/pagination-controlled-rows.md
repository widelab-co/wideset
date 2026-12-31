---
'@wideset/react': minor
---

`Pagination` with `itemsPerPage` shows that value until you change it, as `activePage` does.

**Breaking:** the rows per page the user picks no longer show when `itemsPerPage` stays the same. If you passed it only as a starting value, use `defaultItemsPerPage`; otherwise update it in `onChangeItemsPerPage`.

```tsx
// Before
<Pagination pagesCount={5} rowsPerPageOptions={[10, 20]} itemsPerPage={10} />

// After: a starting value
<Pagination pagesCount={5} rowsPerPageOptions={[10, 20]} defaultItemsPerPage={10} />

// After: controlled
<Pagination
  pagesCount={5}
  rowsPerPageOptions={[10, 20]}
  itemsPerPage={rows}
  onChangeItemsPerPage={setRows}
/>
```
