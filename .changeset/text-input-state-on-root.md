---
'@wideset/react': minor
'@wideset/skills': patch
---

`TextInput`: an `onChange` on `TextInput.Input` no longer stops the field from taking text. It runs before the `onChange` on `TextInput` instead of replacing it, so the field keeps what the user types and `TextInput.ClearButton` appears. A numeric `value` on `TextInput` keeps a half-typed decimal: deleting the last digit of `1.05` leaves `1.0`, not `1`.

**Breaking:** `value`, `disabled` and `readOnly` are no longer accepted on `TextInput.Input`; TypeScript reports them, spread props included. Set there, they did not reach the frame or `TextInput.ClearButton`, which stayed hidden on a filled field or cleared a locked one. Move them to `TextInput`:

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

Form library props move with them, because their types include `disabled` or `value`: `<TextInput {...register('email')}>` instead of `<TextInput.Input {...register('email')} />`.
