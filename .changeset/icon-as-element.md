---
'@wideset/react': minor
'@wideset/skills': patch
---

Every `icon` prop (and `ActionTile`'s `entity`) also takes an element, `icon={<RiCheckLine />}`, besides the component `icon={RiCheckLine}`. Both render the same; use the element in a React Server Component, where passing the component fails `next build` with "Functions cannot be passed directly to Client Components".
