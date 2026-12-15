---
'@wideset/react': minor
'@wideset/skills': patch
---

Every `icon` prop except `Avatar`'s now also takes an element, and so do `ActionTile`'s `entity` and `TreeView.Icon`'s `expandedIcon`: `icon={<RiCheckLine />}`, besides the component `icon={RiCheckLine}`. Both get the part's size, colour and `aria-hidden`; props written on the element win over the part's, except event handlers: when both have an `onClick`, both run. On `Tag.Icon`, `Tile.Icon`, `ActionTile.Icon` and `ActionTile.Entity` the part's handler is on the element around the icon, so `stopPropagation()` in the icon's handler skips it. Use the element in a React Server Component, where passing the component fails `next build` with "Functions cannot be passed directly to Client Components". `Avatar` and `Avatar.Icon` are unchanged: their `icon` takes any node, so pass the element there. `Sidebar.Item`'s icon is now `aria-hidden` like every other part's. The new `IconSource` type names what these props accept.

**Breaking for code that reads these props:** their types widened from `RemixiconComponentType` to `IconSource`, so code that renders one as a component (`const I = props.icon; <I />`) stops compiling. Render it through a check instead:

```tsx
import { isValidElement } from 'react';

const { icon: Icon } = props;
const rendered = isValidElement(Icon) ? Icon : Icon && <Icon />;
```
