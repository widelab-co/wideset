---
'@wideset/react': minor
---

Pagination accepts `pagesCount={0}` for empty results and renders nothing instead of throwing, and adds page-link parts (`Pagination.Pages`, `Link`, `Previous`, `Next`, `Ellipsis`, `PageMenu`, `MenuItem`) with `getPaginationRange` and `clampPage` for pages that have their own URL, in both the `numbers` and `overflow` layouts; pass your router's link with `asChild`.
