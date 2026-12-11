# FormField

## When to use

- Any form control that needs a visible label, a hint or a validation message: `TextInput`,
  `Textarea`, `Select`, `MultiSelect`, `ComboBox`, `DatePicker`, `FileUpload`.
- A labelled group of radios or checkboxes (`WrapperComponent="fieldset"`).

## When not to use

- A control whose own label is enough (a `Checkbox` or `Switch` with `label`) → the control's
  label prop.
- A search or filter field in a toolbar → `TextInput` with `aria-label`, no FormField.
- Feedback about the whole form (a failed save) → `InlineAlert` above the form.

## Do / Don't

```tsx
// Do: a group in a fieldset, named on the group itself
<FormField label="Payment method" WrapperComponent="fieldset" helperText="Pick one.">
  <RadioButton.Group aria-label="Payment method" defaultValue="card">
    <RadioButton value="card" label="Card" />
    <RadioButton value="bank-transfer" label="Bank transfer" />
  </RadioButton.Group>
</FormField>

// Don't: label not linked, red border with no reason
<FormField label="Email">
  <TextInput variant="danger" />
</FormField>

// Don't: two controls under one label; the label names only one of them
<FormField label="Name" htmlFor="first" helperText="As on your ID.">
  <TextInput id="first" />
  <TextInput id="last" />
</FormField>
```

## Gotchas

- Props other than `className`, `variant`, `WrapperComponent`, the texts, `helperTextId`,
  `suffix`, `tooltip`, `tooltipAriaLabel` and `aside` go to the label part, and HTML attributes
  among them (`htmlFor`, `id`, `data-*`) land on the `<label>` when it renders. Only `className`
  and the `ref` reach the root.
- Wideset text inputs, selects, pickers, checkboxes, switches, sliders and groups are wired
  wherever they sit in `children`, wrapped in your own component or not. A group (`CheckboxGroup`,
  `RadioButton.Group`, `SegmentedControl`) takes the link, not its items; a control inside a
  Popup, Modal, StatusModal, Sidepanel or menu opened from the field is not linked. `FileUpload` is not wired:
  pass it `aria-describedby={helperTextId}` yourself. A `RadioButton.Group asChild` whose child
  sets its own `aria-describedby` or `aria-invalid` keeps the child's values, not the field's.
- A plain element (`<input>`, `<div>`) is wired only as the single child (not a Fragment):
  FormField adds its helper text id to the element's own `aria-describedby` and sets
  `aria-invalid` while an error shows. Controls inside that element are then not linked. Your own component that renders a plain element is wired only if it passes those
  props on to it.
- The wider group spacing applies only when `Checkbox.Group` or `RadioButton.Group` is the direct
  child. A group inside a wrapper element gets the regular field spacing.
- `errorText` is a string; pass `''` or `undefined` to clear it.
