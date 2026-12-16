---
name: InlineAlert
import: import { InlineAlert } from '@wideset/react'
group: feedback
status: stable
parts: [InlineAlert, InlineAlertTitle, InlineAlertMessage, InlineAlertAction]
related: [SystemAlert, Toast, StatusModal]
docs: https://wideset.co/components/inline-alert
storybook: components-inlinealert--default
---

# InlineAlert

> Feedback that stays attached to the section or workflow it is about.

## When to use

- Something in this part of the page needs fixing, attention or acknowledgement: a declined
  card in the billing section, a warning before a risky step in a form.
- The message should remain visible while the user works in that section.

## When not to use

- Brief feedback on an action that floats above the page and goes away → `Toast`.
- A message for the whole product, above everything (outage, failed payment) → `SystemAlert`.
- The user must respond before continuing → `StatusModal` or `Modal`.
- An error on one field → `errorText` on its `FormField`.

## Anatomy

```tsx
<InlineAlert status="warning" orientation="horizontal">
  <InlineAlert.Title>Review before publishing</InlineAlert.Title> {/* optional */}
  <InlineAlert.Message>This update affects 12 records.</InlineAlert.Message>
  <InlineAlert.Action onClick={review}>Review</InlineAlert.Action> {/* optional, repeatable */}
</InlineAlert>
```

Alerts raised from code (a failed request, a background job) live in your state; render one
alert per item and remove it in `onDismiss`:

```tsx fragment
const [alerts, setAlerts] = useState<{ id: string; title: string; message: string }[]>([]);
const dismiss = (id: string) => setAlerts((list) => list.filter((item) => item.id !== id));

return alerts.map((alert) => (
  <InlineAlert key={alert.id} status="error" onDismiss={() => dismiss(alert.id)}>
    <InlineAlert.Title>{alert.title}</InlineAlert.Title>
    <InlineAlert.Message>{alert.message}</InlineAlert.Message>
  </InlineAlert>
));
```

## Choosing props

| Prop                      | Value                  | Use for                                                        |
| ------------------------- | ---------------------- | -------------------------------------------------------------- |
| `status`                  | `info` (default)       | Neutral guidance.                                              |
|                           | `success`              | Confirm a finished task.                                       |
|                           | `warning`              | Before a risky step.                                           |
|                           | `error`                | Something must be fixed.                                       |
| `orientation`             | `horizontal` (default) | Short message and one action in a wide section.                |
|                           | `vertical`             | Long copy, several actions, or a narrow column (side panel).   |
| `persistent`              | `true`                 | No dismiss button; the condition still holds (failed payment). |
| `dismissed` + `onDismiss` | controlled             | Dismissal must survive a reload or live in your state.         |

`InlineAlert.Action` is a `Button` that defaults to `preset="border"`, `variant="secondary"`,
`size="sm"` and takes the alert's text colour; override any Button prop.

## States

- Dismissible by default. Uncontrolled, it hides itself and stays hidden until it mounts again;
  a new `key` brings it back. Controlled, it hides when `dismissed` is `true`.

## Content

- Title: what happened, a few words. Message: what it means and what to do, one or two
  sentences.
- Action labels are verbs: "Retry", "Review", "Update card".
- Place the alert next to the section it is about, not at the top of the page.

## Accessibility

- `error` renders `role="alert"` (read at once); the other statuses render `role="status"`
  (read when idle).
- The icon is decorative; the text must carry the meaning, not the colour.
- `dismissAriaLabel` names the close button (default `'Dismiss'`).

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

## API

Full props: `https://wideset.co/components/inline-alert.md` · Types:
`packages/design-system/src/components/inline-alert/InlineAlert.types.ts`
