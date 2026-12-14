# Iconography

Wideset ships no icons: every icon is a component from Remix Icon (`@remixicon/react`), the set
the Figma library uses, passed to Wideset as the component or as an element of it. Icons are
`1em` square and `currentColor`, so they follow the font size and text colour around them.

Docs: `https://wideset.co/docs/icons` · Sizing rule:
`packages/design-system/src/styles/utilities/overrides.css`

## Finding an icon

Search remixicon.com and convert the name to PascalCase with an `Ri` prefix:
`arrow-right-line` → `RiArrowRightLine`. Most icons come in `-line` and `-fill`; components use
`-fill` mainly for status glyphs (`RiCheckboxCircleFill`, `RiErrorWarningFill`,
`RiInformationFill`).

```bash
npm install @remixicon/react
```

## Passing icons to components

Every icon prop is called `icon` (`entity` on `ActionTile`), on icon parts (`Button.Icon`,
`Tag.Icon`, `Chip.Icon`, `StatusBadge.Icon`, `Tabs.Icon`, `SegmentedControl.Icon` and `.Item`,
`TextInput.Icon`, `ComboBox.Icon`, `Tile.Icon`, `ActionTile.Icon` and `.Entity`, `Accordion.Icon`,
`NavigationBar.Icon`, `Thumbnail.Icon`, `Spreadsheet.ColumnHeaderIcon`, `TreeView.Icon` and its
`expandedIcon`) and on components or items that hold one icon (`IconButton`, `SplitButton`, `Tile`, `ActionTile`, `Thumbnail`, `Sidebar.Item`,
`TextInput.ClearButton`, `Chip.IconButton`):

- `<Button.Icon icon={RiArrowRightLine} />`
- `<IconButton icon={RiMoreLine} aria-label="More actions" />`

Each `icon` takes the component (`icon={RiArrowRightLine}`) or an element of it
(`icon={<RiArrowRightLine />}`); both get the part's size, colour and `aria-hidden`. Props
written on the element (`className`, `aria-hidden`, `focusable`, `data-slot`) win over the
part's. In a client file, use the component. In a React Server Component (a Next.js App Router file without
`'use client'`), use the element: React cannot pass a component, which is a function, to a Client
Component, and `next build` fails with "Functions cannot be passed directly to Client Components".

`Avatar` and `Avatar.Icon` are the exception: their `icon` takes any node, so pass the element
(`icon={<RiRobot2Line />}`) in every file, never the component.

```tsx
import { RiArrowRightLine, RiMoreLine } from '@remixicon/react';
import { Button, IconButton } from '@wideset/react';

<Button>
  Continue
  <Button.Icon icon={RiArrowRightLine} />
</Button>

<IconButton icon={RiMoreLine} aria-label="More actions" />
```

```tsx
// app/page.tsx: a Server Component
import { RiArrowRightLine } from '@remixicon/react';
import { Button, ButtonIcon } from '@wideset/react';

export default function Page() {
  return (
    <Button>
      Continue
      <ButtonIcon icon={<RiArrowRightLine />} />
    </Button>
  );
}
```

Order in the children decides the side: an icon part before the label is leading, after it is
trailing.

Leave the element bare: no `className`, `aria-*` or `size` on it. The part sets those, and an
attribute written on the element wins over the part's.

## Size and colour

Inside a component, the icon is sized and coloured for you; do not add classes to change it.
On its own, an icon is `1em` and `currentColor` (Wideset resets Remix's fixed 24px attributes to
`1em`):

```tsx
<RiCheckLine className="text-ws-500 text-ws-semantic-positive" />
<span className="typography-body-md text-ws-static-subtle inline-flex items-center gap-ws-3">
  <RiTimeLine aria-hidden="true" />
  Updated 2 min ago
</span>
```

- Size with the font-size tokens (`text-ws-400` = 1rem, `text-ws-500` = 1.25rem,
  `text-ws-600` = 1.5rem) or let it inherit from the text it sits in.
- For a fixed box, `size-ws-control-md` (1.25rem) and the other `size-ws-control-*` steps
  override the `1em` reset.
- Colour with `text-ws-*` classes; never `fill` or `color` props with raw values.

## Accessibility

- Icons inside Wideset parts are rendered with `aria-hidden`; the visible label names the
  control.
- An icon-only control needs a name: `aria-label` on `IconButton`; an icon-only
  `SegmentedControl.Item` (`icon` and no children) requires `aria-label` or `aria-labelledby`
  by type. Pair it with a Tooltip when the meaning is not obvious.
- A standalone decorative icon gets `aria-hidden="true"`. A standalone icon that carries meaning
  (a status with no text) gets `role="img"` and `aria-label`, or visible text next to it.
- Colour alone never carries meaning; pair a coloured icon with text or a label.

## Common choices

Prefer the `Line` style; use `Fill` to show a selected or active state, one style per surface. An
icon repeats meaning, it does not replace it: if a row of icons needs tooltips to be understood,
use labels.

| Meaning                       | Icon                                                                             |
| ----------------------------- | -------------------------------------------------------------------------------- |
| Add                           | `RiAddLine`                                                                      |
| Edit                          | `RiPencilLine`                                                                   |
| Delete                        | `RiDeleteBinLine`                                                                |
| Close, dismiss                | `RiCloseLine`                                                                    |
| Search                        | `RiSearchLine`                                                                   |
| Filter                        | `RiFilter3Line`                                                                  |
| More actions                  | `RiMoreLine`                                                                     |
| Settings                      | `RiSettings3Line`                                                                |
| Open externally               | `RiExternalLinkLine`                                                             |
| Download, upload              | `RiDownloadLine`, `RiUploadLine`                                                 |
| Success, warning, error, info | `RiCheckboxCircleLine`, `RiAlertLine`, `RiErrorWarningLine`, `RiInformationLine` |

## Banned

- Inline `<svg>` or icon files for something Remix has; other icon libraries.
- `width`/`height` attributes or Tailwind size classes (`w-5`, `h-5`, `text-xl`) on icons.

## Light and dark

Icons follow `currentColor`, so they flip with the text colour classes under `.dark`.
