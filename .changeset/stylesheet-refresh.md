---
'wideset': minor
'@wideset/skills': patch
---

`wideset add` now updates `styles/wideset.css` when that is safe, keeps the files you changed instead of stopping at them (without a terminal or with the new `--yes`), and lists kept files that may be out of date when a file it wrote uses them.
