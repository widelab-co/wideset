---
'@wideset/react': major
---

Wideset supports React 19 only: `react` and `react-dom` peer dependencies are now `^19.0.0`. On React 18 refs to many components did not reach their element, and CI never ran there. Components installed from the registry no longer use `lib/wideset/useIsomorphicLayoutEffect.ts`: after updating them, you can delete that file.

**Breaking:** an app on React 18 can no longer install `@wideset/react`. Update the app to React 19 first ([upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)), then Wideset:

```bash
npm install react@^19 react-dom@^19 @wideset/react@latest
npm install -D @types/react@^19 @types/react-dom@^19
```
