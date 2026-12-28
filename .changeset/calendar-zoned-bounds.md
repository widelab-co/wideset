---
'@wideset/react': patch
---

`Calendar` with `timeZone`: `startMonth`, `endMonth`, `fromMonth`, `toMonth`, `fromYear` and `toYear` are now read in that zone. The first or last month of the range is no longer disabled by mistake, and every month you can pick is the month shown. A plain `Date` bound counts as the month it falls in in `timeZone`; pass a `TZDate` to name a month in that zone.
