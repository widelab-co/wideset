---
'@wideset/react': minor
'@wideset/skills': patch
---

**Breaking:** `Sidebar.Section` no longer hides itself by reading its children: to show a section in one mode only, wrap the whole section in `Sidebar.Expanded` or `Sidebar.Collapsed`, and render it conditionally when it may have no content (migration below). The section now works the same when its parts are rendered by your own component or written in a React Server Component.

A `Sidebar.Section` used to render nothing when it had no children, or when its only children were `Sidebar.Expanded` / `Sidebar.Collapsed` with nothing for the current mode. It now always renders, so it stays as an empty element that still takes a gap (and, when `scrollable`, the free height). Move the mode wrapper outside the section, and render the section only when it has content:

```tsx
// Before
<Sidebar.Section scrollable>
  <Sidebar.Expanded>
    <nav>…</nav>
  </Sidebar.Expanded>
</Sidebar.Section>

<Sidebar.Section scrollable>{ready && <Nav />}</Sidebar.Section>

// After
<Sidebar.Expanded>
  <Sidebar.Section scrollable>
    <nav>…</nav>
  </Sidebar.Section>
</Sidebar.Expanded>

{ready && (
  <Sidebar.Section scrollable>
    <Nav />
  </Sidebar.Section>
)}
```

A section with other content, or with both `Sidebar.Expanded` and `Sidebar.Collapsed`, renders as before.
