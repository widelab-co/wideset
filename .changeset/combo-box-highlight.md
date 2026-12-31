---
'@wideset/react': patch
---

`ComboBox` keeps the highlighted option when its parent re-renders with a new `options` array; the highlight used to jump back to the selected or first option.
