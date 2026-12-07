---
'@wideset/react': minor
'@wideset/skills': patch
---

`Sidebar.Section` no longer inspects its children, so it works the same when its parts are rendered by your own component or written in a React Server Component. To show a section in one mode only, wrap the whole section in `Sidebar.Expanded` or `Sidebar.Collapsed`.

**Breaking:** a `Sidebar.Section` whose only children were `Sidebar.Expanded` / `Sidebar.Collapsed` used to render nothing in a mode it had no content for. It now always renders, so in that mode it stays as an empty element that still takes a gap (and, when `scrollable`, the free height). Move the mode wrapper outside the section:

```tsx
// Before
<Sidebar.Section scrollable>
  <Sidebar.Expanded>
    <nav>…</nav>
  </Sidebar.Expanded>
</Sidebar.Section>

// After
<Sidebar.Expanded>
  <Sidebar.Section scrollable>
    <nav>…</nav>
  </Sidebar.Section>
</Sidebar.Expanded>
```

A section that holds anything besides the mode wrappers, or holds both `Sidebar.Expanded` and `Sidebar.Collapsed`, renders as before.
