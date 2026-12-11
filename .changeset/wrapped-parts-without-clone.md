---
'@wideset/react': patch
---

`Avatar.Group` and `FormField` now work when their parts are wrapped in a component of your own. Grouped avatars keep distinct colours and their stacking, with any number of avatars. `FormField` now links every Wideset control inside it, wrapped or not, to its helper and error text and marks it invalid while an error shows; before, only its direct child was linked. A plain element such as a `<div>` that is FormField's only child still takes the link itself, and the controls inside it are not linked. Controls inside a popup, modal, sidepanel or menu opened from the field are not linked.
