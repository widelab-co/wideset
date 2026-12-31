---
'@wideset/react': patch
---

Many components no longer lose a default when the prop is passed as `undefined`: the accessible name, role, button or input type, `tabIndex`, `variant` / `preset` / `size` and popup offsets.

For example, `<Breadcrumbs aria-label={label}>` with no `label` set had no accessible name. In these components any other prop passed as `undefined` now also counts as left out. Not covered yet: `role`, `type` and `tabIndex` that Radix sets on triggers, tabs, menus and form controls such as `Modal.Trigger`, `Tabs.Item` and `Checkbox`. To turn a default off, pass a value: `aria-hidden={false}`, `aria-current={false}`, `role="presentation"`. To name a dialog, a `TreeView` item or an `Illustration` with `aria-label` instead of its title or label, pass `aria-labelledby=""` along with it; `aria-labelledby={undefined}` no longer does that. `aria-describedby={undefined}` on `Modal.Content`, `StatusModal.Content`, `Sidepanel.Panel` and `Popup.Container` still removes the description.
