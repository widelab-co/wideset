---
'@wideset/react': patch
---

`require('@wideset/react')` has CommonJS types: a CommonJS project with TypeScript's `module` set to `node16` or `node18` no longer fails with TS1479 when it imports `@wideset/react`, `@wideset/react/utils` or a stylesheet.
