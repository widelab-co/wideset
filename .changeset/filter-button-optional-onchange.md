---
'@wideset/react': patch
---

`FilterButton` no longer requires `onChange`: with `defaultValue`, or no value at all, it keeps the selection itself, and choosing or clearing an option no longer throws when the handler is missing.
