---
'@wideset/react': patch
---

Components keep their styles when an app without Tailwind imports `@wideset/react/styles` and `@wideset/react/preflight` from a CSS file. Vite put the browser reset after the component classes, so buttons, fields and cards lost their background, padding and radius. Both stylesheets now start with the full layer order, so the import order no longer matters.
