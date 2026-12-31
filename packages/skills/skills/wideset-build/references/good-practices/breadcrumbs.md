# Breadcrumbs

## When to use

- Pages nested two or more levels deep (Projects › Wideset › Settings), above the page title.
- File and folder paths.

## When not to use

- Switching between sibling sections of the same page → `Tabs`.
- Primary app navigation → `Sidebar`.
- A single "back to …" link → `LinkButton`.
- Progress through ordered steps → `ProgressStepper`.

## Do / Don't

```tsx
// Do: one source of dividers
<Breadcrumbs separator="slash">…</Breadcrumbs>

// Don't: separator plus manual dividers draws two between every pair
<Breadcrumbs separator="arrow">
  <Breadcrumbs.Item>Projects</Breadcrumbs.Item>
  <Breadcrumbs.Divider separator="arrow" />
  <Breadcrumbs.Item>Wideset</Breadcrumbs.Item>
</Breadcrumbs>
```

- Don't set `aria-current` or `disabled` on the last `Breadcrumbs.Item` yourself.
- Don't put an icon on every crumb.

## Gotchas

- In a component of your own, render the crumb with `Breadcrumbs.Item`: it brings its `<li>` and is
  marked as the current page when it is last. A component that renders its own `<li>` instead sets
  `aria-current="page"` itself. Bare text and plain tags get both from the root.
- A `Breadcrumbs.Item` that is the current page can't be clicked or reached with Tab. For a menu or
  another popup there (a project switcher), put the trigger outside:
  `<DropdownMenu.Trigger asChild><Breadcrumbs.Item>…`. The item cannot see a trigger inside it, so
  `<Breadcrumbs.Item asChild><DropdownMenu.Trigger>…` needs `aria-disabled={false}` on the item, as
  does an item in a tooltip that must stay active.
- One component of your own renders one crumb. When the last child returns several, all of them are
  marked as the current page and their links stop working. Put a list directly in `Breadcrumbs`, as
  a `map` or a fragment.
- The last child is treated as the current page. Never end the list with a `Breadcrumbs.Divider`.
- `Breadcrumbs.Divider` with neither `separator` nor children renders nothing.
- With `asChild`, layout of the child's content (icon + text) is yours; the item styles still
  apply to the child.
