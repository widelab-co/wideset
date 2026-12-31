---
'@wideset/react': patch
'@wideset/skills': patch
---

Blocks (released with the docs site): dates, times and short amounts read the same on the server and in every browser, so a server-rendered block hydrates in Safari and on Node 22. Times are read in one named zone (`ZONE`; swap it for the user's), and a range names both months: `Nov 1 – Nov 30, 2026`. The skills say how to format a date that a server renders.
