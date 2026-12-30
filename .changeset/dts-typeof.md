---
'@wideset/react': patch
---

`TextInput.Input`, `.Button`, `.IconButton`, `.Icon` and `.ClearButton` are typed again in the published types instead of `any`, so `next build` no longer fails on an untyped `event` parameter and unknown props are errors. `MultiSelect.Content`'s `position` prop is typed again too.
