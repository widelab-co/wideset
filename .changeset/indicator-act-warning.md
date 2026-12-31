---
'@wideset/react': patch
---

`Tabs` and `SegmentedControl` no longer log "An update to Tabs.List inside a test was not wrapped in act(...)" (or "An update to SegmentedControl…") in your tests, on mount or when the selection changes. The selection indicator now moves without re-rendering the component. If you keep DOM snapshots of these components, update them: the indicator's classes and inline style changed, and with nothing selected it is now in the DOM, hidden.
