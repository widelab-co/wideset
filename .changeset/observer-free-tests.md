---
'@wideset/react': patch
---

`Tabs`, `SegmentedControl` and `Spreadsheet` no longer throw `ResizeObserver is not defined` when they render where it does not exist, such as Jest or Vitest with jsdom. Keep a polyfill in your test setup if you have one: Radix still needs it for `Slider`, for checkboxes, switches and radios inside a `<form>` (`SegmentedControl` included), and for scrollable content the pointer enters (`Card`, `Popup`, `Sidepanel`, `Sidebar`).
