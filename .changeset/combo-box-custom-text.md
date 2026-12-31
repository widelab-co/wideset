---
'@wideset/react': minor
'@wideset/skills': patch
---

`ComboBox` always accepts typed text, and `disallowCustomValue` is removed: use `Select` when only listed options are valid.

`ComboBox` also gets a `filter` prop and a `ComboBox.Empty` part for composed use. Focus returns to the field after a pick, Escape or clearing, unless your `onChange` or `onClear` moves it. Text that equals an option's `value` stays as typed while the list is open, Enter that confirms an IME composition no longer picks an option, and `disabled` on `ComboBox.Trigger` alone also blocks opening and clearing.

**Breaking:** `disallowCustomValue` is gone. `Select` with `hasSearch` takes its place; its change handler is `onValueChange`.

```tsx
// before
<ComboBox options={countries} value={country} onChange={setCountry} disallowCustomValue />

// after
<Select options={countries} value={country} onValueChange={setCountry} hasSearch />
```
