---
'@wideset/react': patch
'@wideset/skills': patch
---

Blocks: dates, times and short amounts read the same on the server and in every browser, so the server's HTML is kept. Some blocks failed to hydrate in Safari or on Node 22, and more would once their sample dates were replaced with times that carry a zone. Each now formats in one named time zone (`ZONE`, UTC until you swap it for the user's), and a range names both months: `Nov 1 – Nov 30, 2026`. The skills say how to format a date that a server renders.
