# InlineAlert

## When to use

- Something in this part of the page needs fixing, attention or acknowledgement: a declined
  card in the billing section, a warning before a risky step in a form.
- The message should remain visible while the user works in that section.

## When not to use

- Brief feedback on an action that floats above the page and goes away → `Toast`.
- A message for the whole product, above everything (outage, failed payment) → `SystemAlert`.
- The user must respond before continuing → `StatusModal` or `Modal`.
- An error on one field → `errorText` on its `FormField`.

## Do / Don't

```tsx
// Do: persistent while the problem exists
<InlineAlert status="error" persistent>
  <InlineAlert.Message>Your card was declined.</InlineAlert.Message>
  <InlineAlert.Action>Update card</InlineAlert.Action>
</InlineAlert>

// Don't: a page-wide outage inside a form section → SystemAlert
// Don't: "Saved!" after a click → Toast
```

## Gotchas

- Any child element that is not `InlineAlert.Title` or `InlineAlert.Message` is laid out as an
  action. Plain text children get no layout of their own: wrap text in `InlineAlert.Message`.
- The title, message and actions are placed by layout, so they look the same in any order; screen
  readers follow the order they are written in, so write title, message, then actions.
- In `vertical`, actions wrap onto a new row when the alert is too narrow for them.
- Status names are `error / warning / success / info`, not SystemAlert's
  `negative / notice / positive`.
