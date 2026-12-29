---
'@wideset/react': patch
---

`@wideset/react/styles` no longer ships unprefixed classes that no component uses (`.collapse`, `.container`, `.table`, `.rounded`, …). They changed elements of an app that uses the same names: the links in a Bootstrap 5 navbar disappeared. Classes that appear only in the documentation and its examples (`w-[20rem]`, `gap-x-ws-8`, …) are gone too; to use such classes in your own code, generate them with your own Tailwind build and `@wideset/react/theme`.
