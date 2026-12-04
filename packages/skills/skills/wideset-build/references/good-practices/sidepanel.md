# Sidepanel

## When to use

- Details of a row or card, opened beside the list it came from (order details).
- Edit forms longer than a Modal comfortably holds.
- Filters that read before the content (left side).

## When not to use

- A short confirmation or a single decision → `Modal`.
- A status the user must acknowledge → `StatusModal`.
- Small content anchored to a trigger → `Popup`.
- Permanent app navigation → `Sidebar`.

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
