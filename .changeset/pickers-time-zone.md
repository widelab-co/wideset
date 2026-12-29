---
'@wideset/react': patch
---

`DatePicker` and `DateRangePicker` with a `timeZone` west of the browser's now highlight the selected day or range; they highlighted the day before, and clicking that day cleared the `DatePicker`.
