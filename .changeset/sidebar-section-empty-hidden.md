---
'@wideset/react': patch
---

Sidebar: a `Sidebar.Section` whose only content is a `Sidebar.Expanded` or `Sidebar.Collapsed` for the other mode now stays in the DOM, empty and hidden, instead of being removed; it also hides when the slot sits inside a fragment or your own wrapper.
