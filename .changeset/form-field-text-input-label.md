---
'@wideset/react': minor
---

`FormField` is written with parts (`FormField.Label`, `LabelSuffix`, `Tooltip`, `Aside`, `Description`, `Error`, `Control`), a new `invalid` prop shows the error in place of the description, a `TextInput`, `Textarea`, `Select`, `MultiSelect`, `DatePicker`, `DateRangePicker` or `TimePicker` without its own `id` connects to the label, in the server's HTML too, and `FormField.Control` connects a native input or a custom control.

**Breaking:**

- The content props are removed. Use the parts: `label` → `FormField.Label`, `suffix` → `FormField.LabelSuffix`, `tooltip` and `tooltipAriaLabel` → `FormField.Tooltip` with `aria-label`, `aside` → `FormField.Aside`, `helperText` → `FormField.Description`, `errorText` → `FormField.Error`.
- `FormField.Error` renders only while the field has `invalid`. Set it from the same state that holds the message.
- `required` and `htmlFor` go on `FormField.Label`. Other props on `FormField` (`id`, `aria-*`, `data-*`) now land on the root element instead of the label: move the ones meant for the label to `FormField.Label`.
- `helperTextId` is removed, and `FormField.Description` and `FormField.Error` take no `id`: Wideset controls are linked to the message for you. Wrap a native input or a custom control in `<FormField.Control asChild>`, which gives it the field's `id`, `aria-describedby` and `aria-invalid`. The field no longer clones a native child to add them.
- Only Wideset controls and `FormField.Control` with `asChild` get the field's `aria-describedby` and `aria-invalid`. Any other element written directly inside `FormField` is placed like a control but gets neither: wrap a native input or a custom control in `<FormField.Control asChild>`.
- `label={null}` for a control with its own label becomes a field without `FormField.Label`.
- The `form-field-label-content`, `form-field-label-row` and `form-field-content` wrappers are gone: parts are direct children of the root grid. Update CSS or tests that target those `data-slot`s.
- The parts inside a field have new `data-slot`s: `field-label` → `form-field-label`, `field-label-suffix` → `form-field-label-suffix`, `field-label-tooltip` → `form-field-tooltip`, `field-label-aside` → `form-field-aside`, `helper-text` → `form-field-description` or `form-field-error`. CSS and tests that target the old names stop matching without an error.

```tsx
// before
<FormField
  label="Email"
  htmlFor="email"
  required
  suffix="(optional)"
  tooltip="Where we send receipts."
  tooltipAriaLabel="About email"
  aside="80 max"
  helperText="We send receipts here."
  errorText={error}
>
  <TextInput id="email" variant={error ? 'danger' : 'primary'} />
</FormField>

// after
<FormField invalid={Boolean(error)}>
  <FormField.Label htmlFor="email" required>
    Email <FormField.LabelSuffix>(optional)</FormField.LabelSuffix>
  </FormField.Label>
  <FormField.Tooltip aria-label="About email">Where we send receipts.</FormField.Tooltip>
  <FormField.Aside>80 max</FormField.Aside>
  <TextInput id="email" variant={error ? 'danger' : 'primary'} />
  <FormField.Description>We send receipts here.</FormField.Description>
  <FormField.Error>{error}</FormField.Error>
</FormField>
```

```tsx
// before: a native input linked by the field
<FormField label="Email" htmlFor="email" errorText={error}>
  <input id="email" />
</FormField>

// after
<FormField invalid={Boolean(error)}>
  <FormField.Label>Email</FormField.Label>
  <FormField.Control asChild>
    <input />
  </FormField.Control>
  <FormField.Error>{error}</FormField.Error>
</FormField>
```
