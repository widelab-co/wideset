---
'@wideset/react': minor
'@wideset/skills': patch
---

`DateRangePicker`: week presets now start on the calendar's first day of the week, so the default en-US locale without `weekStartsOn`, `ISOWeek` or `broadcastCalendar` counts "This Week" from Sunday (pass `weekStartsOn={1}` to keep Monday). After a complete range, the next click starts a new range instead of moving an end of the old one; `selected={null}` clears a controlled range; an uncontrolled preset's name shows only while the range still matches that preset. The registry item now installs `react-day-picker` 9.14 or later.

**Breaking:** without `weekStartsOn`, "This Week" and "Last Week" follow the calendar's week start (`ISOWeek` or `broadcastCalendar` mean Monday, otherwise the `locale`'s) instead of always starting on Monday. With the default en-US locale they now count from Sunday. To keep Monday, pass `weekStartsOn={1}`; the grid then starts on Monday too.

```tsx
// Before: week presets counted from Monday, the grid from Sunday
<DateRangePicker showDatePresets />

// After: pass weekStartsOn to keep Monday for both
<DateRangePicker showDatePresets weekStartsOn={1} />
```
