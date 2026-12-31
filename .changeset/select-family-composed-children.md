---
'@wideset/react': minor
'@wideset/skills': patch
---

`Select`, `MultiSelect` and `ComboBox` work when their parts come from a Server Component or from a component of your own. They no longer look for their own parts among the children: any children mean you compose the control yourself.

The trigger of a composed `Select`, `MultiSelect` or `ComboBox` takes `ref`, `disabled`, `className` and HTML props such as `aria-label` from the root, which used to drop them; `Select` and `ComboBox` also pass `size`, `preset`, `variant` and `placeholder`. The same prop on the trigger wins, except that a disabled root always disables it.

**Breaking:**

- `Select` and `MultiSelect` with both `options` and children that are not their parts used to ignore those children. Now the children win; remove them to keep the `options` list.
- Props you already set on a composed root now reach the trigger, `className` included. Remove the ones you don't want there.
- `ComboBox` without a `ComboBox.Trigger` takes one `ComboBox.Prefix` as its only child. Several children, a `TextInput.Prefix` or a bare icon used to share the default trigger; put them in one `ComboBox.Prefix`.

```tsx
// before
<ComboBox options={countries}>
  <RiMapPinLine />
</ComboBox>

// after
<ComboBox options={countries}>
  <ComboBox.Prefix>
    <ComboBox.Icon icon={RiMapPinLine} />
  </ComboBox.Prefix>
</ComboBox>
```
