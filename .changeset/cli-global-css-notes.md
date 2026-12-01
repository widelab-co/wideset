---
'wideset': patch
'@wideset/react': patch
---

`wideset init` reads the app's global stylesheet and points out what works against the components: a `*` reset outside a cascade layer, which removes their padding, and colors switched on `prefers-color-scheme`, which Wideset does not follow. It does not edit the file. The notes shadcn prints for the stylesheet items no longer assume Vite.
