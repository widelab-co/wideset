---
'@wideset/react': minor
---

StatusBadge renders its content directly and supports custom label elements beside icons.

**Breaking**: If a badge combines an icon with bare text, wrap the text in `StatusBadge.Label` or a custom element. Text-only and icon-only badges keep the same composition.

```tsx
// Before
<StatusBadge>
  <StatusBadge.Icon icon={RiCheckboxCircleFill} />
  Paid
</StatusBadge>

// After
<StatusBadge>
  <StatusBadge.Icon icon={RiCheckboxCircleFill} />
  <StatusBadge.Label>Paid</StatusBadge.Label>
</StatusBadge>
```
