---
---

Blocks only (released with the docs site): the resend cooldown in `check-email`, `verify-email`, `new-password` and `forgot-password` no longer reads the clock while rendering, so a Next.js build with `cacheComponents` can prerender them.
