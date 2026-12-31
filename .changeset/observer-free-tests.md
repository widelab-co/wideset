---
'@wideset/react': patch
---

`Tabs`, `SegmentedControl` and `Spreadsheet` no longer throw `ResizeObserver is not defined` where it does not exist, such as Jest or Vitest with jsdom. `Slider`, and `Checkbox`, `Switch` and `RadioButton` inside a `<form>`, still need a polyfill there, because Radix creates the observer itself.
