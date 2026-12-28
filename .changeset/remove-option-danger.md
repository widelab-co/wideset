---
'@wideset/react': minor
---

Remove the `danger` option variant from Select, MultiSelect and ComboBox, and let `MultiSelect.Option` take a `className`.

**Breaking:** options and `Select.Option`, `MultiSelect.Option` and `ComboBox.Item` no longer take `variant`. Picking from a list is a choice, not an action, so a red row reads as an error. To mark an option anyway, compose the list and style that option yourself:

```tsx
// Before
<Select options={[{ value: 'archive', label: 'Archive' }, { value: 'delete', label: 'Delete', variant: 'danger' }]} />

// After
<Select>
  <Select.Trigger aria-label="Action">
    <Select.Value placeholder="Choose an action" />
  </Select.Trigger>
  <Select.Content>
    <Select.Option value="archive">Archive</Select.Option>
    <Select.Option value="delete" className="text-ws-dynamic-danger-default">
      Delete
    </Select.Option>
  </Select.Content>
</Select>
```

The trigger's `variant="danger"` for failed validation is unchanged.
