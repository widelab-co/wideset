---
'@wideset/react': minor
'@wideset/skills': patch
---

`SegmentedControl.Item` has one way to be icon-only: the `icon` prop, which works the same in a Server Component and inside a component of your own.

**Breaking:** an item whose only child is `SegmentedControl.Icon` now gets the label padding, so it is wider than before. Use `icon` on the item to keep it square:

```tsx
// before
<SegmentedControl.Item value="list" aria-label="List">
  <SegmentedControl.Icon icon={RiListCheck2} />
</SegmentedControl.Item>

// after
<SegmentedControl.Item value="list" aria-label="List" icon={RiListCheck2} />
```
