---
'@wideset/react': patch
---

A prop passed as `undefined` now keeps the component's default, as if it were left out. Before, `<Breadcrumbs aria-label={label}>` with no `label` set lost its accessible name, and the same happened to default roles, button and input types, `tabIndex`, `variant` / `preset` / `size` and popup offsets in many components. `aria-describedby={undefined}` on `Modal.Content`, `StatusModal.Content`, `Sidepanel.Panel` and `Popup.Container` still removes the description.
