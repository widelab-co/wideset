---
'@wideset/react': patch
'@wideset/skills': patch
---

A `SegmentedControl.Item` whose only content is a `SegmentedControl.Icon` gets the square icon-only padding also when the icon comes from a Server Component or from a component of your own. The item needs an `aria-label` or `aria-labelledby` for it; one without a name still logs a warning and now keeps the label padding.
