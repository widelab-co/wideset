---
'@wideset/react': minor
---

Compose FormField labels, suffixes, tooltips, asides, descriptions, and errors, with automatic label association for TextInput.

**Breaking:** Replace FormField's content props with subcomponents. For example, migrate `<FormField label="Email"><TextInput /></FormField>` to `<FormField><FormField.Label>Email</FormField.Label><TextInput /></FormField>`. Native controls in a composed field need an explicit `aria-describedby` for descriptions and errors.
