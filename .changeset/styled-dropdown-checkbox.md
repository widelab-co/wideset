---
'@wideset/react': minor
---

Style DropdownMenu.CheckboxItem as a menu row with a built-in checkbox.

**Breaking:** The default row now includes its own checkbox. To keep a custom indicator, pass a single custom row through `asChild`.

```tsx
// Before
<DropdownMenu.CheckboxItem checked={checked} onCheckedChange={setChecked}>
  Email updates
  <DropdownMenu.ItemIndicator>✓</DropdownMenu.ItemIndicator>
</DropdownMenu.CheckboxItem>

// After
<DropdownMenu.CheckboxItem asChild checked={checked} onCheckedChange={setChecked}>
  <div>
    Email updates
    <DropdownMenu.ItemIndicator>✓</DropdownMenu.ItemIndicator>
  </div>
</DropdownMenu.CheckboxItem>
```
