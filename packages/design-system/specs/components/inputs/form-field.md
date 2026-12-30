---
name: FormField
import: import { FormField } from '@wideset/react'
group: inputs
status: stable
parts:
  [
    FormField,
    FormFieldLabel,
    FormFieldLabelSuffix,
    FormFieldTooltip,
    FormFieldAside,
    FormFieldControl,
    FormFieldDescription,
    FormFieldError,
  ]
related: [TextInput, Textarea, Select, MultiSelect, ComboBox, FileUpload]
docs: https://wideset.co/components/form-field
storybook: form-formfield--default
---

# FormField

> One labelled form field: a label, the control, and the helper or error text under it, wired
> together for screen readers.

## When to use

- Any form control that needs a visible label, a hint or a validation message: `TextInput`,
  `Textarea`, `Select`, `MultiSelect`, `ComboBox`, `DatePicker`, `FileUpload`.
- A labelled group of radios or checkboxes (`WrapperComponent="fieldset"`).

## When not to use

- A control whose own label is enough (a `Checkbox` or `Switch` with `label`) → the control's
  label prop.
- A search or filter field in a toolbar → `TextInput` with `aria-label`, no FormField.
- Feedback about the whole form (a failed save) → `InlineAlert` above the form.

## Anatomy

```tsx
<FormField invalid={Boolean(error)}>
  <FormField.Label required>Billing email</FormField.Label>
  <TextInput name="email" type="email" required variant={error ? 'danger' : 'primary'} />
  <FormField.Description>We send receipts here.</FormField.Description>
  <FormField.Error>{error}</FormField.Error>
</FormField>
```

| Part                    | Use for                                                                                       |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| `FormField.Label`       | A short, visible label. Omit it when the control has its own label.                           |
| `FormField.LabelSuffix` | Quiet text inside the label, such as `(optional)`.                                            |
| `FormField.Tooltip`     | Additional information behind an info button beside the label.                                |
| `FormField.Aside`       | A counter or link at the end of the label row.                                                |
| `FormField.Description` | A hint the user needs before entering a value.                                                |
| `FormField.Error`       | A message explaining how to fix the value. Shows in place of the description while `invalid`. |
| `FormField.Control`     | A native input or custom control (`asChild`), or your own layout around Wideset controls.     |

The default `vertical` variant puts the description or error under the control. Use
`horizontal` on wider forms to place it under the label, beside the control. The horizontal label
column keeps its width while the control shrinks, so switch to `vertical` on narrow screens.
Set the control's `variant="danger"` when you also want its error styling.

## Accessibility

- `required` on `FormField.Label` draws a decorative asterisk. Set `required` on the control too.
- A `TextInput`, `Textarea`, `Select`, `MultiSelect`, `DatePicker`, `DateRangePicker`,
  `TimePicker`, or the element inside `<FormField.Control asChild>`, without its own `id` connects
  to the label automatically. Any other control needs `htmlFor` on `FormField.Label` with the same
  `id`: set both or neither. A label with its own `id` doesn't connect automatically: give it
  `htmlFor` too. A label's `for` doesn't reach `ComboBox`, `Calendar` or a radio,
  checkbox or tile group: give the label an `id` and pass it to them as `aria-labelledby`.
- Use `WrapperComponent="fieldset"` for a group of controls. Give the group an accessible
  name with `aria-label` or point its `aria-labelledby` at the label's `id`.
- The tooltip button defaults to "More information". Supply `aria-label` on
  `FormField.Tooltip` when you need a more specific or localized name.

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

## API

[FormField props and examples](https://wideset.co/components/form-field.md)
