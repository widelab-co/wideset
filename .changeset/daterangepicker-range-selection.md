---
'@wideset/react': patch
'@wideset/skills': patch
---

`DateRangePicker`: after a complete range, the next click in the calendar starts a new range instead of moving an end of the old one. `selected={null}` clears a controlled range (`undefined` still makes the field uncontrolled). A preset's name stays in the field only while the range is still that preset's, so it no longer outlives an app reset or midnight. Week presets start on the calendar grid's first day (`weekStartsOn`, else `ISOWeek`, else the locale), so with en-US and no `weekStartsOn` "This Week" now counts from Sunday, not Monday.
