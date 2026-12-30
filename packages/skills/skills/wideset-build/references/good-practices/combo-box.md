# ComboBox

## When to use

- A long list the user knows by name (cities, customers, projects): typing is faster than
  scrolling.
- With `allowCustomValue`: suggestions where a value outside the list is allowed (a new tag, a
  free-text city).

## When not to use

- A short or unfamiliar list the user needs to browse → `Select` (add `hasSearch` if long).
- Several values → `MultiSelect`.
- Free text with no suggestions → `TextInput`.
- A search box that filters a page, not a value → a composed `TextInput` with `type="search"`.

## Do / Don't

```tsx
// Do: inside FormField, labelled by the label's id
<FormField id="city-label" label="City" errorText={error}>
  <ComboBox aria-labelledby="city-label" options={cities} variant={error ? 'danger' : 'primary'} />
</FormField>

// Don't: rely on htmlFor, the combobox stays unnamed
<FormField label="City" htmlFor="city">
  <ComboBox id="city" options={cities} />
</FormField>
```

## Gotchas

- `onChange` receives a string, not an event, and not `onValueChange` as on Select.
- A `value` that matches no option shows the placeholder unless `allowCustomValue` is set.
- `filter` decides what matches; for options already filtered on a server, return `true`.
- With `allowCustomValue`, `onChange` fires on every keystroke with the partial text. Validate
  on blur or submit, not in `onChange`.
- Every `ComboBox.Item` `value` needs a matching `options` entry; without one the item has no
  label and a click only closes the list, it selects nothing.
- In simple mode the only child is a `ComboBox.Prefix`, which the root draws inside the default
  trigger; any other children switch to composed mode. A `ComboBox.Trigger` takes `ref`, `size`,
  `preset`, `variant`, `placeholder`, `className` and `aria-*` from the root; the same prop on
  the trigger wins. Set `hasPrefix` on it when it holds a `ComboBox.Prefix` (simple mode detects
  it).
- No `name`: nothing is submitted with a native form. Read the value from state.
- The trigger has a fixed default width; `className="w-full"` fills a form column.
