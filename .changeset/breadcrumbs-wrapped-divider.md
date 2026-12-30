---
'@wideset/react': minor
'@wideset/skills': patch
---

`Breadcrumbs.Item` and `Breadcrumbs.Divider` work in a Server Component and inside a component of your own: a divider is no longer counted as a list item by screen readers, an empty one leaves no list item behind, and the last item is marked as the current page.

**Breaking:** `Breadcrumbs.Item` and `Breadcrumbs.Divider` now render their own `<li>`. Another component used directly in `Breadcrumbs`, such as a router `Link`, no longer gets one, and is not marked as the current page. Wrap it in `Breadcrumbs.Item`. Text and plain tags still get their `<li>`.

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
