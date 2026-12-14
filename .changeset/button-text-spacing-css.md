---
'@wideset/react': patch
---

`Button` and `Breadcrumbs.Item` give their text the 2px inset in CSS instead of wrapping string children, so text from another component (`<Trans id="save" />`) is spaced like text written directly. The look does not change.
