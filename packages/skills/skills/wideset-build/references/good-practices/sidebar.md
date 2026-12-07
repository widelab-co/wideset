# Sidebar

## When to use

- The persistent left-hand navigation of an application shell, between product areas. Put it in
  an `AppShell`: the sidebar then takes the surface of the app's direction (white with a line,
  grey tint, or the bare grey frame) without any prop. `surface` overrides it.
- When the layout needs both a labelled view and a compact icon-only view.

## When not to use

- Switching sections inside one page → `Tabs`.
- Showing the position in a hierarchy → `Breadcrumbs`.
- A temporary panel of filters or details over the page → `Sidepanel`.
- A menu of actions on one element → `DropdownMenu`.

## Do / Don't

```tsx
// Do: router link through asChild, no children besides the Link element
<Sidebar.Item asChild icon={RiFolder3Line} label="Projects" active={isProjects}>
  <Link to="/projects" />
</Sidebar.Item>

// Don't: children on a plain item (the type forbids it); use label
<Sidebar.Item href="/projects">Projects</Sidebar.Item>

// Do: a named group of items under its title
<Sidebar.Group>
  <Sidebar.GroupTitle>Core team</Sidebar.GroupTitle>
  <Sidebar.Item href="/issues" icon={RiStackLine} label="Issues" />
</Sidebar.Group>

// Don't: a hand-made heading with its own icon; it falls out of line with the items
<div className="flex items-center gap-ws-3"><RiTeamLine /> Core team</div>

// Do: one level of children, indented by the item itself
<Sidebar.Item href="/pages/important" icon={RiFileTextLine} label="Important" nested />

// Don't: a hand-made tree with a guide line
<div className="ml-ws-9 border-l pl-ws-3"><Sidebar.Item … /></div>

// Do: a count on the row's edge
<Sidebar.Item href="/inbox" icon={RiInboxLine} label="Inbox" suffix={3} />

// Don't: an absolutely placed count over the row; it misses the shared right edge
<div className="relative"><Sidebar.Item … /><span className="absolute right-ws-5">3</span></div>

// Don't: content swapped per mode (it remounts, drops focus and jumps while the width travels)
<Sidebar.Content>{collapsed ? <RailNav /> : <FullNav />}</Sidebar.Content>

// Do: one tree
<Sidebar.Content>{nav}</Sidebar.Content>

// Do: a search field the rail has no room for stays mounted and hides
<TextInput size="sm" className="transition-[opacity,visibility] duration-(--ws-motion-duration-slow) group-data-[state=collapsed]/sidebar:invisible group-data-[state=collapsed]/sidebar:opacity-0">…</TextInput>

// Do: a group's one "+" is its action, a shortcut shows on hover
<Sidebar.Group>
  <Sidebar.GroupTitle>Shared</Sidebar.GroupTitle>
  <Sidebar.GroupAction>
    <IconButton size="xs" preset="ghost" variant="secondary" icon={RiAddLine} aria-label="Add a shared page" />
  </Sidebar.GroupAction>
  <Sidebar.Item href="/inbox" icon={RiInboxLine} label="Inbox" suffix="⌘1" suffixOnHover />
</Sidebar.Group>

// Don't: a group that scrolls on its own; the content is the one scroll area
<Sidebar.Group className="overflow-y-auto">…</Sidebar.Group>

// Don't: a "+" laid over the title by hand; it lands off the suffixes' edge
<div className="relative">…<IconButton className="absolute right-ws-0 top-ws-0" … /></div>
```

## Gotchas

- Content hidden from the rail keeps its height: a search field under the mark leaves a gap in
  the collapsed header, so nothing below it moves on a toggle.
- `Sidebar.Header` is a row: everything else first, then `Sidebar.Trigger` as its last direct
  child. The header makes what precedes the trigger shrink; give that content
  `overflow-hidden` (or `truncate`) and keep fixed padding inside it, or the rail cuts the
  trigger off. Stack several rows in one wrapper, not as siblings.
- `Sidebar.GroupAction` must come right after `Sidebar.GroupTitle`, both as direct children of
  the group: placed after the items, or wrapped in an element of your own, it takes a row of its
  own.
- `Sidebar.GroupTitle` and `Sidebar.GroupAction` throw outside a `Sidebar.Group`.
- Native `overflow` on your own wrapper inside the sidebar gives a second, unstyled scrollbar;
  put the content in `Sidebar.Content` instead.
- A row action (a "…" menu) is a button and cannot sit in `suffix`: the row is a link. Lay it
  over the row's right edge as a sibling, at the suffix's inset.
- The item's `icon` takes a component (`icon={RiFolder3Line}`), not an element.
- Under a `SidebarProvider`, `collapsed`, `defaultCollapsed` and `onCollapsedChange` on `Sidebar`
  are ignored: set them on the provider.
- `useSidebar()` throws outside a `SidebarProvider` and outside a `Sidebar`.
- A `Sidebar.Trigger` outside the sidebar is a plain icon button: place it yourself.
- `onCollapsedChange` fires in both modes; with `collapsed` set, nothing changes until you update it.
- `Sidebar.Trigger` with `asChild` merges the toggle onto your own button.
- Every part except `Sidebar.Header` throws when it is in neither a `<Sidebar>` nor a `<SidebarProvider>`.
- Restyling the sidebar's fill or line through `className` fights the surface classes; set
  `AppShell direction` (or `surface`) instead.
