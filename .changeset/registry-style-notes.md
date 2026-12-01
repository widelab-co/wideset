---
'@wideset/react': patch
'@wideset/skills': patch
---

The notes shadcn prints for the stylesheet items no longer assume Vite: they name the app entry point for Next.js too. The setup skill covers an app's own global CSS: a `*` reset outside a cascade layer, and colors switched on `prefers-color-scheme`.
