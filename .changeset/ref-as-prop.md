---
'@wideset/react': minor
---

Every component takes `ref` as a regular prop (React 19) instead of through `forwardRef`, and every component that renders an element now puts the ref on it. New: `Calendar` (its root), `Avatar.Agent`, `Avatar.Icon`, `Avatar.Image`, `Avatar.Initials`, `Avatar.Status`, `MultiSelect.Option`, `MultiSelect.Value`, `FileUpload.Dropzone` (merged with `zoneProps.ref`), `FileUpload.Trigger`, `Select.Search` and `TextInput.Icon`; `StatusBadge.Icon` already put it there and now accepts it in its type. `Button.TruncatedText` takes span props (`className`, `ref`, …) like the other parts.

**Breaking:** props types include `ref` (`ButtonProps` is `ComponentProps<'button'> & …`), and the compound types (`BreadcrumbsWithSubComponents`, `ToastWithSubComponents`, …) are `FC<Props> & { … }` instead of `ForwardRefExoticComponent`. Code that spreads one component's props onto another element now has to leave `ref` out, and code typed against `ForwardRefExoticComponent` or checking `$$typeof` for `forward_ref` has to change. `ComponentRef<typeof Button>`, `ComponentPropsWithoutRef<typeof Button>` and wrapping a component in your own `forwardRef` work as before.

```tsx
// Before
function Stage(props: AvatarProps) {
  return <Avatar.Group {...props} />;
}

// After: AvatarProps carries a span ref, Avatar.Group renders a div
function Stage(props: Omit<AvatarProps, 'ref'>) {
  return <Avatar.Group {...props} />;
}
```
