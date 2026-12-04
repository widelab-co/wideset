---
'@wideset/react': patch
---

`Calendar` names the month in its header and month grid in `locale` (the grid's `monthGridLabels.months` still wins), keeps the month and year grids open when the page re-renders, and stops its arrows and its month and year grids at `startMonth` and `endMonth` (or the deprecated `fromMonth`, `toMonth`, `fromYear` and `toYear`).
