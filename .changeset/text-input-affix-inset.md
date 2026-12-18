---
'@wideset/react': patch
---

`TextInput.Prefix` and `TextInput.Suffix` choose their inset from the parts they hold in CSS, so a `TextInput.Button`, `TextInput.IconButton` or `TextInput.ClearButton` rendered by your own component or written in a React Server Component gets the same inset as one placed directly (before, a text button there took the icon inset). An affix holding a clear button next to an icon now takes the icon inset while the field is empty and the clear button is hidden. Pass `content` to fix the inset yourself.
