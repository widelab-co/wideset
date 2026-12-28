---
'@wideset/react': minor
'@wideset/skills': patch
---

`TextInput`: an `onChange` on `TextInput.Input` no longer stops the field from taking text. It runs before the `onChange` on `TextInput` instead of replacing it, so the field keeps what the user types and `TextInput.ClearButton` appears.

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
