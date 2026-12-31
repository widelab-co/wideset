---
'@wideset/react': minor
'@wideset/skills': patch
---

`MultiSelect` with a `name` submits its selected values with a native form, one entry per value. A composed `MultiSelect` submits the `value` you pass to the root.

**Breaking:** if you added your own hidden inputs with the same name, remove them, or each value is submitted twice.

```tsx
// before
<MultiSelect name="teams" options={teams} value={value} onValueChange={setValue} />;
{
  value.map((team) => <input key={team} type="hidden" name="teams" value={team} />);
}

// after
<MultiSelect name="teams" options={teams} value={value} onValueChange={setValue} />;
```
