---
'@wideset/react': minor
'@wideset/skills': patch
---

`TextInput`: an `onChange` on `TextInput.Input` no longer blocks typing; `value`, `disabled` and `readOnly` go on `TextInput` only.

The `onChange` on `TextInput.Input` runs before the one on `TextInput` instead of replacing it, so the field keeps what the user types and `TextInput.ClearButton` appears.

A numeric `value` on a `type="number"` field no longer rewrites the text while the user edits it: deleting the last digit of `1.05` leaves `1.0`, not `1`. Leading zeros stay as typed too; in a whole-number field, pass `String(value)` to have them removed (it also turns `1.0` back into `1`).

**Breaking:** `value`, `disabled` and `readOnly` are no longer accepted on `TextInput.Input`; TypeScript reports them, spread props included, and untyped code has them ignored. Set there, they did not reach the frame or `TextInput.ClearButton`, which stayed hidden on a filled field or cleared a locked one. Move them to `TextInput`:

```tsx
// before
<TextInput>
  <TextInput.Input value={query} onChange={handleChange} disabled={loading} />
</TextInput>

// after
<TextInput value={query} onChange={handleChange} disabled={loading}>
  <TextInput.Input />
</TextInput>
```

With react-hook-form, use `Controller` with a default value (`''` for an empty field) and spread its `field` on `TextInput`. `register()` no longer type-checks on `TextInput.Input`, because its type includes `disabled`; on `TextInput` it type-checks, but default and reset values disappear on the next render.
