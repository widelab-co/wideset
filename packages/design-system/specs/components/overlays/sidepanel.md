---
name: Sidepanel
import: import { Sidepanel } from '@wideset/react'
group: overlays
status: stable
parts:
  [
    Sidepanel,
    SidepanelTrigger,
    SidepanelPanel,
    SidepanelActions,
    SidepanelHeader,
    SidepanelTitle,
    SidepanelDescription,
    SidepanelContent,
    SidepanelFooter,
    SidepanelClose,
  ]
related: [Modal, Popup, Sidebar]
docs: https://wideset.co/components/sidepanel
storybook: components-sidepanel--default
---

# Sidepanel

> A full-height panel over the page edge for details, long forms or filters, without leaving the page.

## When to use

- Details of a row or card, opened beside the list it came from (order details).
- Edit forms longer than a Modal comfortably holds.
- Filters that read before the content (left side).

## When not to use

- A short confirmation or a single decision → `Modal`.
- A status the user must acknowledge → `StatusModal`.
- Small content anchored to a trigger → `Popup`.
- Permanent app navigation → `Sidebar`.

## Anatomy

```tsx
<Sidepanel>
  <Sidepanel.Trigger asChild>
    <Button variant="secondary" preset="border">
      View order details
    </Button>
  </Sidepanel.Trigger>
  <Sidepanel.Panel side="right" size="sm">
    <Sidepanel.Header>
      <div>
        <Sidepanel.Title>Order #4821</Sidepanel.Title>
        <Sidepanel.Description>Awaiting shipment</Sidepanel.Description>
      </div>
      <Sidepanel.Actions>
        <Sidepanel.Close />
      </Sidepanel.Actions>
    </Sidepanel.Header>
    <Sidepanel.Content>…</Sidepanel.Content>
    <Sidepanel.Footer>
      <Button onClick={ship}>Mark as shipped</Button>
      <Sidepanel.Close asChild>
        <Button variant="secondary" preset="border">
          Cancel
        </Button>
      </Sidepanel.Close>
    </Sidepanel.Footer>
  </Sidepanel.Panel>
</Sidepanel>
```

`Sidepanel.Panel` portals itself, draws the overlay and traps focus. `Sidepanel.Content` is the
scrolling body; Header and Footer stay fixed.

## Choosing props

| Prop              | Value                              | Use for                                                                        |
| ----------------- | ---------------------------------- | ------------------------------------------------------------------------------ |
| `side`            | on Panel: `right` (default)        | Details and edit forms, next to the content they describe.                     |
|                   | `left`                             | Navigation or filters that read before the content.                            |
| `size`            | on Panel: `sm`                     | Details and short forms.                                                       |
|                   | `md` (default)                     | Longer forms.                                                                  |
|                   | `lg`                               | Tables or side-by-side content.                                                |
| `portalContainer` | on Panel: DOM container            | Mounts the panel and scrim in a custom container. Defaults to `document.body`. |
| `divider`         | on Header / Footer, default `true` | `false` when the content already separates itself.                             |

Pick the smallest `size` that fits; on narrow screens every size takes the full width.
State: `open` + `onOpenChange` (controlled) or `defaultOpen`, on `Sidepanel` (Radix Dialog).

Leave `portalContainer` unset when opening a Sidepanel from a Modal if the custom host is in a
separate DOM branch. The Modal can hide that branch from screen readers.

## States

- Closed / open; slides in from its side unless motion is off (`defaultMotion` on Panel or
  `MotionProvider`).

## Content

- Title names the object or task ("Order #4821", "Filters"); description is one short status
  or hint line.
- Footer: the primary action plus Cancel or Close.

## Accessibility

- Always render `Sidepanel.Title`; it names the dialog. Without `Sidepanel.Description`, pass
  `aria-describedby={undefined}` to `Sidepanel.Panel`.
- `Sidepanel.Close` renders an icon button named “Close sidepanel”. Use `asChild` for a custom
  control, such as a Cancel button in the footer. Give custom icon-only controls an accessible name.
- Focus moves inside on open and returns to the trigger on close; Escape and an outside click close it.

## Do / Don't

- Do put `Sidepanel.Actions` inside `Sidepanel.Header` beside a wrapper for the title and description. The actions move below the title when space is tight.
- Do compose a Sidepanel inside `Modal.Content` when it opens over that Modal.
- Do keep the list behind the panel in place, so closing returns the user to where they were.
- Do keep one side per kind of panel across the product.
- Don't open a Sidepanel from a Sidepanel; replace the content instead.
- Don't use it as the app navigation → `Sidebar`.

## Gotchas

- There is no `persistent` prop. To block outside clicks and Escape, call
  `event.preventDefault()` in `onPointerDownOutside` and `onEscapeKeyDown` on `Sidepanel.Panel`.
- On `Sidepanel.Content`, `className` styles the padded inner box and `wrapperClassName` the
  scroll wrapper (the opposite of `Popup.Content`).
- The surface part is `Sidepanel.Panel`, not `Sidepanel.Content`.
- `Sidepanel.Trigger` is unstyled. Use `asChild` with a `Button` or `IconButton`.

## API

Full props: `https://wideset.co/components/sidepanel.md` · Types:
`packages/design-system/src/components/sidepanel/Sidepanel.types.ts`
