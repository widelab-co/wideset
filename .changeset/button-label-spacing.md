---
'@wideset/react': minor
---

Fix extra spacing in Button labels made of adjacent text and numbers. `Button.Icon` and `SplitButton.Icon` now forward refs and props such as `onClick`, `style`, and `title` to the SVG.

**Breaking:** `Button.Icon` and `SplitButton.Icon` now use SVG event types and reject `children`. Update explicitly typed handlers to use `SVGSVGElement`, use `className` for icon color, and put any label beside the icon.

Before

```tsx
const onIconClick: MouseEventHandler<HTMLDivElement> = (event) => log(event.currentTarget.id);
```

After

```tsx
const onIconClick: MouseEventHandler<SVGSVGElement> = (event) => log(event.currentTarget.id);
```
