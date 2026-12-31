---
'@wideset/react': patch
---

A component's default accessible name, role, button or input type, `tabIndex`, `variant` / `preset` / `size` or popup offset is no longer lost when that prop is passed as `undefined`.

For example, `<Breadcrumbs aria-label={label}>` with no `label` set had no accessible name. In these components any other prop passed as `undefined` now also counts as left out. To turn a default off, pass a value: `aria-hidden={false}`, `aria-current={false}`, `role="presentation"`. `aria-describedby={undefined}` on `Modal.Content`, `StatusModal.Content`, `Sidepanel.Panel` and `Popup.Container` still removes the description.
