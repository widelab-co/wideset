---
'@wideset/react': minor
---

`FilterButton` no longer requires `onChange`: with `defaultValue`, or no value at all, it keeps the selection itself, and choosing or clearing an option no longer throws when the handler is missing.

**Breaking for code that reads `onChange` from `FilterButtonProps`:** its type now includes `undefined`, so a wrapper that calls it directly stops compiling. Call it with `?.`:

```tsx
// before
props.onChange(values);
// after
props.onChange?.(values);
```

`Parameters<FilterButtonProps['onChange']>` becomes `Parameters<NonNullable<FilterButtonProps['onChange']>>`.
