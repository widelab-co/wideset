---
'@wideset/react': patch
---

`Select` with a search field (`hasSearch` or `Select.Search`) keeps the field usable from the keyboard: the field has focus when the list opens, so ArrowDown goes to the first option (with `Select.Search` it skipped to the second); typing on an option goes into the field instead of jumping by typeahead; ArrowUp on the first option and Shift+Tab return to the field; and `Select.Search` keeps focus while typing when a value is selected.
