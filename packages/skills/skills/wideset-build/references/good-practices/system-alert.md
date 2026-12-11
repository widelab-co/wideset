# SystemAlert

## When to use

- Product- or account-wide conditions: the workspace is back online, a payment failed,
  maintenance tonight, a new version is ready, you are viewing a shared copy.
- It sits at the top of the page, above everything else.

## When not to use

- Feedback about one section or form → `InlineAlert`.
- A short reaction to something the user just did → `Toast`.

## Do / Don't

```tsx
// Do: let the action pick its colour from the alert
<SystemAlert status="negative" emphasis="high">
  <SystemAlert.Message>Payment failed for your plan</SystemAlert.Message>
  <SystemAlert.Action>Update card</SystemAlert.Action>
</SystemAlert>

// Don't: force a variant on a high alert (loses the on-colour styling)
<SystemAlert.Action variant="primary">Update card</SystemAlert.Action>

// Don't: InlineAlert status names
<SystemAlert status="error" />   // → status="negative"
```

## Gotchas

- Status names differ from InlineAlert and Toast: `negative / notice / positive / info / neutral`.
- The default status is `info`, as on InlineAlert; set `status` whenever the tone matters.
- Any child element that is not `SystemAlert.Message` is laid out as an action; the message always
  shows before the actions. Screen readers follow the order they are written in, so write the
  message first.
- `SystemAlert.Action` throws outside a `SystemAlert`.
- Dismissal is `dismissible={false}` here, `persistent` on InlineAlert.
