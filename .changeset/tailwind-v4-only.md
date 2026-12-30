---
'wideset': minor
'@wideset/skills': patch
---

Wideset works with Tailwind CSS v4 or without Tailwind, and now says so when a project uses Tailwind v3. There the build fails, or components lose their styles without an error. `wideset init` stops with a message before it changes anything, and `wideset add` warns in a project that is already set up. `wideset info` also finds packages installed at the root of a monorepo. The `wideset-setup` skill tells agents to ask before upgrading.
