---
'@wideset/react': patch
'@wideset/skills': patch
---

`require('@wideset/react')` has CommonJS types: a CommonJS project with TypeScript's `module` set to `node16` or `node18`, or to `nodenext` before TypeScript 5.8, no longer fails with TS1479 when it imports `@wideset/react`, `@wideset/react/utils` or a stylesheet. It needs TypeScript 5.3 or later.
