---
'@wideset/react': patch
---

`@wideset/react/styles` ships only the Tailwind classes components use. It also carried unprefixed classes no component needs (`.collapse`, `.container`, `.table`, `.rounded`, …), which changed elements of an app that uses the same names: the links in a Bootstrap 5 navbar disappeared. Classes that appear only in the documentation examples (`w-[24rem]`, `gap-x-ws-8`, …) are gone too; to use such classes in your own code, generate them with your own Tailwind build and `@wideset/react/theme`.
