---
'@wideset/react': patch
---

An icon passed as an element from a Server Component, `icon={<RiAddLine />}`, no longer crashes the page in a production Next build. When the server payload grows past a few KB, React sends the element as a lazy reference, which every `icon` prop now renders.
