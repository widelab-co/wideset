# ActionBar

## When to use

- Actions on a selection of table rows, list items or files: Publish, Export, Delete.
- Actions on the state of a page that the user should not lose sight of, such as "Unsaved
  changes" with Discard and Save.
- The bar appears while that context exists and goes away when it ends.

## When not to use

- Actions that are always available → `Button` / `IconButton` in the page or table header.
- Feedback after an action ran → `Toast`.
- One default action with alternatives → `SplitButton`.

## Do / Don't

```tsx
// Do: keep it mounted and toggle isOpen, so it animates out
<ActionBar isOpen={selected.length > 0}>…</ActionBar>

// Don't: unmount it on close (no exit animation)
{selected.length > 0 && <ActionBar isOpen>…</ActionBar>}

// Don't: actions straight on the bar, outside ActionBar.Actions
<ActionBar isOpen><Button size="sm">Delete</Button></ActionBar>

// Don't: a control without ActionBar.Item (the arrow keys skip it)
<ActionBar.Actions><Button size="sm">Delete</Button></ActionBar.Actions>

// Don't: md / lg buttons inside
<ActionBar.Item asChild><Button>Delete</Button></ActionBar.Item>   // use size="sm"
```

## Gotchas

- `isOpen` defaults to `false`; a bar without it renders invisible.
- The bar holds no state: its label and actions read your selection or page state, and the
  actions change it.
- A trigger (`Tooltip.Trigger`, `DropdownMenu.Trigger`, `Popup.Trigger`) wraps the item:
  `<Trigger asChild>`, then `<ActionBar.Item asChild>`, then the button. Inside it, the arrow
  keys still reach the item.
- Put `disabled` on `ActionBar.Item`, not on the button inside, so the toolbar knows to skip it.
- The bar is `position: fixed` to the viewport, also for a table inside a card: it stays on
  screen while the user scrolls and selects. An ancestor with `transform`, `filter` or
  `contain` (an animated page wrapper, for one) becomes its containing block and pins it to
  that element instead; render the bar outside such a wrapper.
- Default copy is English (the toolbar's `'Actions'`); pass `aria-label` to translate it.
