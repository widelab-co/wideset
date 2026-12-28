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
// Do: give the group a visible label and use it to name the group.
<FormField WrapperComponent="fieldset">
  <FormField.Label id="payment-method">Payment method</FormField.Label>
  <RadioButton.Group aria-labelledby="payment-method" defaultValue="card">
    <RadioButton value="card" label="Card" />
    <RadioButton value="bank-transfer" label="Bank transfer" />
  </RadioButton.Group>
  <FormField.Description>Pick one.</FormField.Description>
</FormField>

// Don't: put two inputs under a single field label.
<FormField>
  <FormField.Label>Name</FormField.Label>
  <TextInput id="first" />
  <TextInput id="last" />
</FormField>
```

## Gotchas

- Wideset controls that support FormField receive the description or error relationship
  automatically. The relationship applies to a radio or checkbox group as a whole and
  stays within the field when the control opens an overlay.
- `FormField.Error` renders nothing until the field is `invalid`. Set `invalid` from the same
  state that holds the message.
- Wrap a native input or a custom control in `<FormField.Control asChild>`: it gets the field's
  `id`, the description or error as `aria-describedby`, and `aria-invalid`. Its own
  `aria-describedby` is kept next to the field's message. Without `asChild`,
  `FormField.Control` is a `div` for your own layout (an input beside a button), and the Wideset
  controls inside connect themselves.
- Only Wideset controls and `FormField.Control` take the control's place. Any other element
  written directly in the field lands out of place, with no error.
- Only the first control in a field connects to the label. For several inputs under one label,
  use `WrapperComponent="fieldset"`, name it with the label's `id`, and give each input an
  `aria-label`.
