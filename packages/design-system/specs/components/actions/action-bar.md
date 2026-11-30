---
name: ActionBar
import: import { ActionBar, Tooltip } from '@wideset/react'
group: actions
status: stable
parts: [ActionBar, ActionBarLabel, ActionBarActions, ActionBarItem]
related: [Button, IconButton, Checkbox, Tooltip, Table]
docs: https://wideset.co/components/action-bar
storybook: components-actionbar--default
---

# ActionBar

> A floating container with a short label and the actions for what the user is working on.

## When to use

- Actions on a selection of table rows, list items or files: Publish, Export, Delete.
- Actions on the state of a page that the user should not lose sight of, such as "Unsaved
  changes" with Discard and Save.
- The bar appears while that context exists and goes away when it ends.

## When not to use

- Actions that are always available → `Button` / `IconButton` in the page or table header.
- Feedback after an action ran → `Toast`.
- One default action with alternatives → `SplitButton`.

## Anatomy

```tsx
<ActionBar isOpen={selected.length > 0}>
  <ActionBar.Label>{selected.length} rows selected</ActionBar.Label>
  <ActionBar.Actions>
    <Tooltip size="sm" arrow={false}>
      <Tooltip.Trigger asChild>
        <ActionBar.Item asChild>
          <IconButton
            variant="secondary"
            preset="ghost"
            size="sm"
            icon={RiCloseLine}
            aria-label="Clear selection"
          />
        </ActionBar.Item>
      </Tooltip.Trigger>
      <Tooltip.Content>
        <Tooltip.Label>Clear selection</Tooltip.Label>
      </Tooltip.Content>
    </Tooltip>
    <ActionBar.Item asChild>
      <Button variant="secondary" size="sm">
        <Button.Icon icon={RiSendPlaneLine} />
        Publish
      </Button>
    </ActionBar.Item>
    <Tooltip size="sm" arrow={false}>
      <Tooltip.Trigger asChild>
        <ActionBar.Item asChild>
          <IconButton
            variant="danger"
            preset="ghost"
            size="sm"
            icon={RiDeleteBin6Line}
            aria-label="Delete"
          />
        </ActionBar.Item>
      </Tooltip.Trigger>
      <Tooltip.Content>
        <Tooltip.Label>Delete</Tooltip.Label>
      </Tooltip.Content>
    </Tooltip>
  </ActionBar.Actions>
</ActionBar>
```

The floating container holds `ActionBar.Label` and `ActionBar.Actions`, the raised segment
beside it. Every control in the segment is wrapped in `ActionBar.Item asChild`: the item makes
it one stop of the toolbar. A tooltip wraps the item: `<Tooltip size="sm" arrow={false}>`, then
`<Tooltip.Trigger asChild>`, then `<ActionBar.Item asChild>`.

## Choosing props

| Prop                                | Value                      | Use for                                                           |
| ----------------------------------- | -------------------------- | ----------------------------------------------------------------- |
| `isOpen`                            | `false` (default) / `true` | Visibility. Tie it to the context, such as "selection not empty". |
| `position`                          | `bottom` (default)         | Stays clear of the table header and page title.                   |
|                                     | `top`                      | Something already occupies the bottom (chat button, banner).      |
| `align`                             | `center` (default)         | A full-width table or page.                                       |
|                                     | `left` / `right`           | The context lives in one column (list beside a detail pane).      |
| `disabled` on `ActionBar.Item`      | `true`                     | An action that does not apply now; the toolbar skips it.          |
| `aria-label` on `ActionBar.Actions` | `'Actions'` (default)      | Name the toolbar, such as "Actions for the selected clients".     |

## States

- Open: fades and slides in. Closed: stays mounted, invisible, `aria-hidden` and `inert`, so it
  can animate out.

## Content

- The label says what the actions apply to: "4 rows selected", "1 file selected", "Unsaved
  changes". Write the plural yourself; the bar formats nothing.
- A few actions, all `size="sm"`: the main one a filled `Button variant="secondary"`, the rest
  ghost or bordered `IconButton`s, each in a small `Tooltip`, a destructive one last with
  `variant="danger"`. A clear or dismiss action is a ghost `IconButton` with `RiCloseLine`.
- More than four actions: put the rest behind a "More actions" `IconButton` (`RiMoreFill`) that
  opens a `DropdownMenu`.
- For a selection, Select all stays in the table or list header as a `Checkbox`; the bar does
  not repeat it.

## Accessibility

- `ActionBar.Actions` is a toolbar: Tab enters it once, the arrow keys, Home and End move
  between its items, and Tab leaves it. Wrap every control in `ActionBar.Item`, or the arrow
  keys skip it.
- Closed, the bar is `inert` and hidden from assistive tech; it cannot be tabbed into.
- `ActionBar.Label` is plain text. To announce a changing count, render a status message
  outside the bar (`<p role="status" className="sr-only">`): the bar is hidden while closed, so
  a live region inside it misses the first selection and the clearing.
- Icon-only actions need `aria-label`; their tooltip repeats it but does not name the control.
- An action that empties the selection closes the bar under the focused button: move focus back
  to the list, such as the header's Select all checkbox.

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

## API

Full props: `https://wideset.co/components/action-bar.md` · Types:
`packages/design-system/src/components/action-bar/ActionBar.types.ts`
