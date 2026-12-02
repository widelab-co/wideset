---
'@wideset/react': patch
'@wideset/skills': patch
---

`ToastProvider`, `DatePicker` and `TimePicker` no longer read the clock while rendering, so `next build` passes in an app with `cacheComponents` on, which is what `create-next-app` now generates. `Calendar` shown directly on a page and `DateRangePicker` with `defaultDatePreset` still need today's date: pass `today` or wrap them in `<Suspense>`.
