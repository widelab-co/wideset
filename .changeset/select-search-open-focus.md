---
'@wideset/react': patch
---

`Select.Search` keeps focus when the `Select` opens, so ArrowDown moves to the first option. Before, the first option took focus on open and ArrowDown skipped to the second.
