---
'@wideset/react': patch
---

Render RadioButton's shorthand description outside its label and automatically associate it through `aria-describedby`, so supporting text is separate from the accessible name. Preserve caller-provided description references and click-to-select behavior. Composed RadioButton.Description usage is unchanged and still requires an explicit association.
