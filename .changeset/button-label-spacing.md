---
'@wideset/react': minor
---

Fix extra spacing in Button labels made of adjacent text and numbers, and forward DOM props from `Button.Icon` to its SVG.

**Breaking:** `Button.Icon` and `SplitButton.Icon` now use SVG event types. Update explicitly typed handlers to use `SVGSVGElement`, and use `className` for icon color.

Before

```tsx
const onIconClick: MouseEventHandler<HTMLDivElement> = (event) => log(event.currentTarget.id);
```

After

```tsx
const onIconClick: MouseEventHandler<SVGSVGElement> = (event) => log(event.currentTarget.id);
```
