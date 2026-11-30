# AppShell

## When to use

- The root of every screen in an app with persistent navigation: `Sidebar` beside the page.
- To give the whole app one visual direction (`inset`, `flat`, `frame`, `canvas`) with one prop,
  instead of hand-written backgrounds, margins and shadows.

## When not to use

- Screens before the app (sign in, sign up) or a marketing page → your own layout, no `AppShell`.
- A framed section inside a page → `Card`.
- Record detail over the page → `Sidepanel`.

## Do / Don't

```tsx
// Do
<AppShell direction="frame">
  <Sidebar>…</Sidebar>
  <AppShell.Main>…</AppShell.Main>
</AppShell>
```

```tsx
// Don't: a direction written by hand drifts from Figma and from the other screens
<div className="bg-ws-static-background flex h-dvh">
  <Sidebar className="bg-transparent">…</Sidebar>
  <main className="rounded-ws-container-lg shadow-ws-low m-ws-7 flex-1">…</main>
</div>
```

- Don't give `AppShell.Main` a background, radius, shadow or margin: the direction owns them.
- Don't pick a direction per screen; users notice before they can say why.
- Don't nest a second scroll container around the page content.

## Gotchas

- `AppShell` fills the window (`h-dvh`). Inside a bounded preview, pass a height through
  `className` (`h-[24rem]`).
- `AppShell.Main`, `AppShell.PageBar` and `AppShell.SidebarTrigger` throw outside an `AppShell`.
- `AppShell.SidebarTrigger` needs a `Sidebar` in the same `AppShell`; without one it renders nothing.
  Until hydration, an inert copy (visible, `aria-hidden`, not clickable) holds its place, so the
  page bar does not shift when the real button replaces it. With no `Sidebar`, hydration removes
  the copy and the bar shifts by its width.
- One `Sidebar` per `AppShell`: the trigger follows the first one; a second one is ignored.
- `AppShell.PageBar` sticks to the top of `AppShell.Main`. When the content under it scrolls by
  itself (`min-h-0 flex-1` with its own overflow), the bar simply stays above it.
- On narrow screens the trigger still collapses the `Sidebar` to its rail; `Sidebar` has no drawer
  mode (see `foundations/responsive.md`).
- In `inset` the page scrolls inside the card, so its corners stay put; a calendar or board that
  manages its own scroll fills it with `min-h-0 flex-1`.
- `canvas` leaves the page grey. Put the content in white sections; a bordered `Card` on the grey
  belongs to no direction.
