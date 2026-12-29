---
'@wideset/react': minor
---

Remove the `danger` option variant from Select, MultiSelect and ComboBox, and let `MultiSelect.Option` take a `className`.

**Breaking:** options and `Select.Option`, `MultiSelect.Option` and `ComboBox.Item` no longer take `variant`. Picking from a list is a choice, not an action, so a red row read as an error. Delete the prop, and the option renders as a normal row:

```tsx
// Before
{ value: 'delete', label: 'Delete project', variant: 'danger' }

// After
{ value: 'delete', label: 'Delete project' }
```

To mark an option, give it a `prefix` icon. The trigger's `variant="danger"` for failed validation is unchanged.
