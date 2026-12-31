---
'@wideset/react': minor
'@wideset/skills': patch
---

`Breadcrumbs.Item` and `Breadcrumbs.Divider` work in a Server Component and inside a component of your own: a divider is no longer counted as a list item by screen readers, an empty one leaves no list item behind, and the last item is marked as the current page. One component renders one crumb: a component that returns several gets all of them marked as the current page when it is last, so put a list directly in `Breadcrumbs`.

**Breaking:** `Breadcrumbs.Item` and `Breadcrumbs.Divider` now render their own `<li>`. Another component used directly in `Breadcrumbs`, such as a router `Link`, no longer gets one, and is not marked as the current page. Wrap it in `Breadcrumbs.Item`. Text and plain tags still get their `<li>`. A last item inside another component, such as a tooltip, is now the current page and can't be clicked; set `aria-disabled={false}` on it to keep it active. An item inside `DropdownMenu.Trigger asChild` stays active; an item around the trigger needs `aria-disabled={false}`.

```tsx
// before
<Breadcrumbs separator="slash">
  <Link href="/projects">Projects</Link>
</Breadcrumbs>

// after
<Breadcrumbs separator="slash">
  <Breadcrumbs.Item asChild>
    <Link href="/projects">Projects</Link>
  </Breadcrumbs.Item>
</Breadcrumbs>
```
