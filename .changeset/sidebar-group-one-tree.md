---
'@wideset/react': minor
---

Sidebar: one tree for both modes, a content region that scrolls, and groups with a title.

**Breaking.** `Sidebar.Section`, `Sidebar.SectionHeader`, `Sidebar.Expanded` and `Sidebar.Collapsed` are removed (with `SidebarSection`, `SidebarSectionHeader`, `SidebarExpanded`, `SidebarCollapsed` and their prop types). `Sidebar.Content`, `Sidebar.Group`, `Sidebar.GroupTitle` and `Sidebar.GroupAction` replace them.

- `Sidebar.Content` is everything between `Sidebar.Header` and `Sidebar.Footer`: it takes the height they leave and is the sidebar's one scroll area (it replaces `Sidebar.Section scrollable`).
- `Sidebar.Group` is a run of items inside the content; it does not scroll. `Sidebar.GroupTitle` is the heading over its items and names the group for screen readers; `Sidebar.GroupAction` after it is the title row's "+". The group puts the two on one row. Collapsed, a title is cut short and shows in full in a tooltip on hover, and the action hides.
- New `SidebarProvider` and `useSidebar()`. Wrap the sidebar and the page in the provider and a `Sidebar.Trigger` works anywhere under it (the page's top bar), while `useSidebar()` returns `collapsed`, `setCollapsed` and `toggle` to any component. A `Sidebar` with no provider keeps its own state as before; under a provider, the state props go on the provider.
- Nothing unmounts when the sidebar collapses. `Sidebar.Item` keeps its label and suffix in the row and fades them, so the icons no longer jump while the width animates; a collapsed item is named by its label text instead of an `aria-label`.
- `Sidebar.Header` is a row: its content, then `Sidebar.Trigger` as its last direct child. The content takes the width the trigger leaves and gives it all up when collapsed. A header whose children were stacked needs one wrapper around them.
- `Sidebar.Header` now carries its own vertical padding (`py-ws-3`) and `Sidebar.Trigger` keeps one size in both modes, so the header is as tall collapsed as expanded: remove the vertical padding from the row you put inside it. `Sidebar.Item` has one height in both modes too.
- Collapsed, `Sidebar.Header` and `Sidebar.Footer` keep their content and clip it to the rail instead of centring it. Content of your own that has no place in the rail hides off the root's state.

```tsx
// Before
<Sidebar.Header>
  <Sidebar.Expanded>
    <span>Northwind</span>
  </Sidebar.Expanded>
  <Sidebar.Trigger />
</Sidebar.Header>
<Sidebar.Section scrollable>
  <Sidebar.SectionHeader id="products">Products</Sidebar.SectionHeader>
  <div role="group" aria-labelledby="products">
    <Sidebar.Item href="/payments" icon={RiSecurePaymentLine} label="Payments" />
  </div>
</Sidebar.Section>

// After
<Sidebar.Header>
  <div className="flex items-center">
    <span className="min-w-0 flex-1 truncate transition-opacity duration-(--ws-motion-duration-slow) group-data-[state=collapsed]/sidebar:opacity-0">
      Northwind
    </span>
  </div>
  <Sidebar.Trigger />
</Sidebar.Header>
<Sidebar.Content>
  <Sidebar.Group>
    <Sidebar.GroupTitle>Products</Sidebar.GroupTitle>
    <Sidebar.Item href="/payments" icon={RiSecurePaymentLine} label="Payments" />
  </Sidebar.Group>
</Sidebar.Content>
```

Add `group-data-[state=collapsed]/sidebar:invisible` to anything interactive the rail should hide (a search field, a switcher), so it also leaves the tab order.
