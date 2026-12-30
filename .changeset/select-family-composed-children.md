---
'@wideset/react': minor
'@wideset/skills': patch
---

`Select`, `MultiSelect` and `ComboBox` work when their parts come from a Server Component or from a component of your own. They no longer look for their own parts among the children: any children mean you compose the control yourself. In `ComboBox`, a `ComboBox.Prefix` outside a `ComboBox.Trigger` still goes into the default trigger.

A composed `Select` or `ComboBox` no longer drops its `ref`, `className`, `size`, `preset`, `variant`, `placeholder`, `disabled` and HTML props: the trigger takes them, and the same prop on the trigger wins.

`ComboBox` has a `filter` prop, shows "No results found" when nothing matches (`noResultsLabel`), and has a `ComboBox.Empty` part for composed use. Focus returns to the field after a pick, Escape or clearing.

**Breaking:**

- `ComboBox` accepts only its options by default: typed text that matches none is dropped. Set `allowCustomValue` to keep it. `disallowCustomValue` is deprecated.
- `Select` and `MultiSelect` with both `options` and children that are not their parts used to ignore those children. Now the children win; remove them to keep the `options` list.
- `ComboBox` with children other than `ComboBox.Prefix` and without a `ComboBox.Trigger` used to put them in the default trigger. Put them in a `ComboBox.Prefix`.

```tsx
// before: typed text became the value
<ComboBox options={cities} />

// after
<ComboBox options={cities} allowCustomValue />
```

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
