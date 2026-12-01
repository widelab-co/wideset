---
'@wideset/react': minor
---

Access the DOM elements of `Modal.Close`, `Modal.Title`, `Modal.Description`, and `Modal.Body` through refs.

**Breaking:** `Modal.Close` accepts children only when `asChild` is `true`, and requires a single element in that mode. Use `<Modal.Close />` for the default X. If `asChild` depended on a boolean, choose which form to render.

Before

```tsx
<Modal.Close asChild={useCustomClose}>
  <Button>Cancel</Button>
</Modal.Close>
```

After

```tsx
useCustomClose ? (
  <Modal.Close asChild>
    <Button>Cancel</Button>
  </Modal.Close>
) : (
  <Modal.Close />
);
```
