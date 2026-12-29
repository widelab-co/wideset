---
'@wideset/react': patch
---

`Select`, `MultiSelect` and `Pagination.Numbers` forward their `ref` (to the trigger button, and to the page numbers row). A passed ref no longer replaces the one they use internally, so focus still returns to the trigger after clearing.
