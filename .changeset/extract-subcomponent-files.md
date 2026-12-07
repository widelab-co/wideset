---
'@wideset/react': patch
---

When updating an existing registry install with `--overwrite`, import `ModalTrigger`, `SelectValue`, `TooltipTrigger`, and `TooltipPortal` from their own files instead of their parent component files. Imports from `@wideset/react` still work as before.
