---
'@wideset/react': minor
'@wideset/skills': patch
---

`DateRangePicker`: after a complete range, the next click in the calendar starts a new range instead of moving an end of the old one. `selected={null}` clears a controlled range (`undefined` still makes the field uncontrolled). A preset's name stays in the field only while the range is still that preset's, so it no longer outlives an app reset or midnight. Week presets start on the calendar grid's first day of the week. The registry item now installs `react-day-picker` 9.14 or later.

**Breaking:** without `weekStartsOn`, "This Week" and "Last Week" follow the calendar's week start (`ISOWeek` or `broadcastCalendar` mean Monday, otherwise the `locale`'s) instead of always starting on Monday. With the default en-US locale they now count from Sunday. To keep Monday, pass `weekStartsOn={1}`; the grid then starts on Monday too.

```tsx
// Before: week presets counted from Monday, the grid from Sunday
<DateRangePicker showDatePresets />

// After: pass weekStartsOn to keep Monday for both
<DateRangePicker showDatePresets weekStartsOn={1} />
```
