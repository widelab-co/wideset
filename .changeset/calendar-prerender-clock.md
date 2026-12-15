---
'@wideset/react': patch
'@wideset/skills': patch
---

`Calendar` and `DateRangePicker` with `defaultDatePreset` prerender under Next.js `cacheComponents`. Today now comes from the viewer's browser after hydration, so it is in their time zone (or in `timeZone`, when set) and moves on at midnight. Until hydration, a calendar with no month to show renders an empty grid; after that it stays on the month it opened on until the user navigates. Pass `today` when the server knows the viewer's date.
