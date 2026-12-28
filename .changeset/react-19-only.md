---
'@wideset/react': minor
---

Wideset supports React 19.2 and later only: `react` and `react-dom` peer dependencies are now `^19.2.0`. On React 18 refs to many components did not reach their element, and CI never ran there. Components installed from the registry no longer use `lib/wideset/useIsomorphicLayoutEffect.ts`: after updating them, you can delete that file.

**Breaking:** an app on React 18, 19.0 or 19.1 no longer meets the peer range of `@wideset/react`. Components added from the registry or with the `wideset` CLI need React 19.2 as well, but nothing checks it there: on React 18 they install and then fail when they render. Update the app to React 19.2 first ([upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)), then Wideset:

```bash
npm install react@^19.2 react-dom@^19.2 @wideset/react@latest
npm install -D @types/react@^19 @types/react-dom@^19
```
