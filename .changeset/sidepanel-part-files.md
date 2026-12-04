---
'@wideset/react': minor
---

Style Sidepanel's default close button, keep header actions clear of titles, fix layering above a parent Modal, and allow a custom portal container.

**Breaking:** Move `Sidepanel.Actions` inside `Sidepanel.Header` and group the title and description in a wrapper next to it.

`Sidepanel.Close` now renders a styled X by default. To supply a custom control, use `<Sidepanel.Close asChild><Button>Cancel</Button></Sidepanel.Close>` instead of passing children to bare `Sidepanel.Close`.

Before

```tsx
<Sidepanel.Actions>{actions}</Sidepanel.Actions>
<Sidepanel.Header>
  <Sidepanel.Title>Order details</Sidepanel.Title>
</Sidepanel.Header>
```

After

```tsx
<Sidepanel.Header>
  <div>
    <Sidepanel.Title>Order details</Sidepanel.Title>
  </div>
  <Sidepanel.Actions>{actions}</Sidepanel.Actions>
</Sidepanel.Header>
```
