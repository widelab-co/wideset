---
'@wideset/react': patch
---

Component files copied by the CLI or the shadcn registry pass the ESLint config of a new Next.js app. Behaviour that changes with it:

- `ComboBox` keeps the highlighted option when its parent re-renders with a new `options` array; the highlight used to jump back to the selected or first option.
- `Avatar` keeps its `fallback` mounted across re-renders instead of mounting it again each time.
- `Pagination` with `itemsPerPage` shows that value until you change it, as `activePage` does. It used to show the rows per page the user picked even when `onChangeItemsPerPage` did not update the prop; use `defaultItemsPerPage` when you only want a starting value.
