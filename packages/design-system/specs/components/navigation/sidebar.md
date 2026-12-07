---
name: Sidebar
import: import { Sidebar } from '@wideset/react'
group: navigation
status: stable
parts:
  [
    Sidebar,
    SidebarHeader,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupTitle,
    SidebarGroupAction,
    SidebarItem,
    SidebarTrigger,
    SidebarProvider,
  ]
related: [AppShell, Tabs, Breadcrumbs, Sidepanel]
docs: https://wideset.co/components/sidebar
storybook: components-sidebar--default
---

# Sidebar

> The app's primary navigation: a vertical rail of pages that collapses to icons.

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

## Anatomy

```tsx
<Sidebar>
  <Sidebar.Header>
    <div className="flex items-center">
      <span className="typography-label-strong-sm text-ws-static-strong indent-ws-5 min-w-0 flex-1 truncate transition-opacity duration-(--ws-motion-duration-slow) group-data-[state=collapsed]/sidebar:opacity-0">
        Northwind
      </span>
    </div>
    <Sidebar.Trigger />
  </Sidebar.Header>
  <Sidebar.Content>
    <nav aria-label="Main" className="gap-ws-2 flex flex-col">
      <Sidebar.Item href="/" icon={RiDashboardLine} label="Dashboard" active />
      <Sidebar.Item href="/projects" icon={RiFolder3Line} label="Projects" />
      <Sidebar.Group>
        <Sidebar.GroupTitle>Products</Sidebar.GroupTitle>
        <Sidebar.Item href="/payments" icon={RiSecurePaymentLine} label="Payments" />
      </Sidebar.Group>
    </nav>
  </Sidebar.Content>
</Sidebar>
```

One tree serves both modes and nothing unmounts on a toggle: `Sidebar.Item`, a group's title and
`Sidebar.Trigger` adapt on their own, and the rail clips the rest. An item keeps its label and
suffix in the row and fades them, so the icons never move while the sidebar's width travels.

The sidebar is three regions: `Sidebar.Header`, `Sidebar.Content` and `Sidebar.Footer`.
`Sidebar.Content` holds everything between the other two, takes the height they leave and is the
one scroll area. A `Sidebar.Group` is a run of items inside it and never scrolls on its own; with
a `Sidebar.GroupTitle` as its first child it is a named group under a heading.

The sidebar holds its own collapsed state. Wrap it and the page in a `SidebarProvider` when
something outside it needs that state: a `Sidebar.Trigger` in the page's top bar, or a page
component reading `useSidebar()` (`collapsed`, `setCollapsed`, `toggle`). The state props then go
on the provider.

```tsx
<SidebarProvider defaultCollapsed>
  <AppShell>
    <Sidebar>…</Sidebar>
    <AppShell.Main>
      <Sidebar.Trigger />
    </AppShell.Main>
  </AppShell>
</SidebarProvider>
```

The root fills its parent's height; place it in a full-height flex row next to the page.

## Choosing props

| Prop               | Value                         | Use for                                                                                  |
| ------------------ | ----------------------------- | ---------------------------------------------------------------------------------------- |
| `defaultCollapsed` | boolean                       | Start collapsed, sidebar owns the state.                                                 |
| `collapsed`        | boolean + `onCollapsedChange` | You own the state (persisted preference, responsive rules).                              |
| `SidebarProvider`  | around the sidebar and page   | A trigger or `useSidebar()` outside the sidebar; it takes the state props instead.       |
| `surface`          | `page`, `tinted`, `frame`     | Only outside an `AppShell`, or to override its direction.                                |
| `suffixOnHover`    | on `Sidebar.Item`             | A keyboard shortcut in `suffix`: shown on hover and keyboard focus only, its space kept. |
| `icon` / `label`   | on `Sidebar.Item`             | Remix icon component and visible label; both, always.                                    |
| `active`           | on `Sidebar.Item`             | The current page; one per sidebar.                                                       |
| `disabled`         | on `Sidebar.Item`             | A page the user's plan or role does not include yet.                                     |
| `asChild`          | on `Sidebar.Item`             | Render as a router `Link`; icon and label are injected into it.                          |

## States

- Expanded / collapsed: the root carries `data-state="expanded" | "collapsed"`.
- Collapsed, item icons sit on the rail's centre line, where they were when expanded. Nothing in
  the rail is offset to make room for a scrollbar.
- `Sidebar.Header` lays out its content and the trigger in a row, carries its own vertical
  padding, and `Sidebar.Trigger` keeps one size, so the header is as tall collapsed as expanded.
  Give the content no vertical padding of its own.
- Collapsed, `Sidebar.Header` and `Sidebar.Footer` keep their content and clip it to the rail:
  what comes first in a row (the mark, the avatar) stays, the rest is cut off.
- Item active (`aria-current="page"`), hover, pressed, focus, disabled (`aria-disabled`, out of
  the tab order, click blocked).

## Content

- Labels are page names, one or two words, sentence case.
- Every item has an icon: collapsed mode shows nothing else.
- Content of your own that the rail has no room for stays mounted and hides off the root's state:
  `transition-opacity group-data-[state=collapsed]/sidebar:opacity-0` for text, plus
  `group-data-[state=collapsed]/sidebar:invisible` when it holds a control, so it leaves the tab
  order. Text beside a trigger takes `min-w-0 flex-1 truncate`, so it gives its width to the
  trigger as the rail narrows.
- A row whose first element the rail keeps (an avatar and a name) closes its padding in to centre
  that element: `group-data-[state=collapsed]/sidebar:px-ws-2` with `transition-[padding]`.
- A count or badge on a row is its `suffix` (`suffix={3}`): it sits on the row's right edge,
  in line with every other suffix. Never position it yourself.
- What sits at the bottom (an invite button, the account switcher) goes in `Sidebar.Footer`, which
  keeps the groups' inset so its edges line up with theirs.
- A child page under an item (pages inside "Pages") is `nested`: indented so its icon starts under
  the parent's label, one level deep, with its own icon. The indent is the whole cue: never draw a
  guide line or add margins to build a tree.
- A group's heading is a `Sidebar.GroupTitle`, its first child. Its one action (a "+") is a
  `Sidebar.GroupAction` written right after the title: the group puts the two on one row, the
  action on the right edge, with no wrapper.
- Group titles are one or two words; collapsed, the rail cuts them to their first letters
  ("P…") and shows the whole title in a tooltip on hover, so put the distinguishing word first.
- Everything on the right of the sidebar ends on one edge: suffixes, a group's "+", the
  arrows in the header and the footer. An absolutely placed button misses the edge.
- Every icon button in the sidebar is the same `IconButton size="xs"` (secondary, ghost), on the
  right edge above: the header's switcher arrow and a group's "+" then read as one family, with
  the same hover box. A bigger arrow beside a smaller "+" looks like two different controls.
- A keyboard shortcut (`⌘1`) is a hint: put it in `suffix` with `suffixOnHover`, so it shows on
  hover and keyboard focus and the column stays quiet. Counts and badges stay visible.
- A line across the sidebar (above the account, between groups): on `page` it may run edge to
  edge, where it meets the sidebar's own right line; on `frame` it keeps the nav's inset, because
  edge to edge it stops short of the page and reads as broken.
- Prefer hiding a page the user will never reach over showing it disabled.

## Accessibility

- Wrap items in a `<nav aria-label="…">`; the sidebar root is a plain `div`.
- A collapsed item keeps its label in the DOM, faded out, so the link is named by its text in
  both modes; no `aria-label` is needed.
- Never render the trigger or the items conditionally on `collapsed`: mounted once, they keep
  focus when the sidebar toggles.
- A `Sidebar.Group` holding a `Sidebar.GroupTitle` is a `role="group"` named by that title, in
  both modes; you wire no `id` or `aria-labelledby`. A group without a title has no role.
- Hide a control from the rail with `invisible`, not opacity alone: a faded control still takes
  focus.
- `Sidebar.Trigger` names itself ("Collapse sidebar" / "Expand sidebar", via `collapseLabel` /
  `expandLabel`) and sets `aria-expanded` / `aria-controls`.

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

## API

Full props: `https://wideset.co/components/sidebar.md` · Types:
`packages/design-system/src/components/sidebar/Sidebar.types.ts`
