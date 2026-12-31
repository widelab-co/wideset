---
---

Blocks only (released with the docs site): the resend cooldown in `check-email`, `verify-email`, `new-password` and `forgot-password` and the running times in the Tasks pane of `agent-code` no longer read the clock while rendering, so a Next.js build with `cacheComponents` can prerender them.
