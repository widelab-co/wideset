---
'@wideset/react': patch
'@wideset/skills': patch
---

`Switch` points `aria-describedby` at its `Switch.Description` in server-rendered HTML even when the description is rendered by your own component or written in a React Server Component; before, it was linked only after hydration. A description given its own `id` is linked after hydration; pass the same id as `aria-describedby` on the switch to link it in the server HTML too.
