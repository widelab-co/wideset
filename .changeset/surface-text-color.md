---
'@wideset/react': minor
---

`Card` (bordered), `Modal`, `Sidepanel`, `StatusModal`, `Popup` and the pop-ups built on it (`ComboBox`, `DatePicker`, `DateRangePicker`, `FilterButton`) set their own text color (`text-ws-static-base`) next to their background. Their content used to inherit the page's color, which made it unreadable on a page with light text, such as the `create-next-app` template when the system is dark.

**Breaking:** content in these surfaces no longer takes the color of the page or of a wrapper. If you relied on that, set the color on the surface itself.

```tsx
// Before: the card's content took the wrapper's color
<div className="text-ws-static-strong">
  <Card>
    <Card.Content>Three invoices are due this week.</Card.Content>
  </Card>
</div>

// After: set it on the surface
<Card className="text-ws-static-strong">
  <Card.Content>Three invoices are due this week.</Card.Content>
</Card>
```
