# @wideset/skills

## 1.3.0

### Patch Changes

- 93689de: `InlineAlert` and `SystemAlert` have one way to write their content, the parts, and the parts now work when passed from a React Server Component, wrapped in your own component or loaded with `React.lazy`: the alert lays them out by `data-slot` instead of reading its children. `InlineAlert.Title`, `InlineAlert.Message` and `SystemAlert.Message` render their own `span`, take `className` and other props (`id`, `aria-*`, `data-*`) and forward `ref`; both `Action` parts forward `ref` too.
- 62fe7c8: New `Count`: how many items sit behind a label (a tab, a list group, a section heading, a filter). By default it is the plain grey number read with the label before it; `contained` draws it in a 24px outlined pill, for a count beside an icon or on its own.
- fb5a2fd: New `Shortcut` component shows the keyboard shortcut for an action, one `Shortcut.Key` per key (`⌘ ⇧ ⌥ ⌃` read by name, `↵ ↑ ↓ ← →` drawn as icons), in a `strong` cap or `weak` inline, with an `inverse` variant for dark surfaces such as Tooltip; `useModifier()` gives the shortcut modifier for the user's platform (`⌘` on Apple devices, `Ctrl` elsewhere); the skills know when to use it.
- e21d59d: `Sidebar` gains collapsible groups: `Sidebar.Group` (`SidebarGroup`; `open` / `defaultOpen` / `onOpenChange`) folds the rows in its `Sidebar.GroupContent` (`SidebarGroupContent`) under a head, either a `Sidebar.Item` with a `Sidebar.GroupTrigger` (`SidebarGroupTrigger`) chevron beside it or a `<Sidebar.SectionHeader collapsible>`. Both toggles are buttons with `aria-expanded`; collapsed, the rail hides an item group's chevron and rows and keeps a collapsible section's chevron.
- 8ab918d: `wideset-build` points agents at the new `## Tokens` section of each component's Markdown page and at `/graph.json`, so a surface Wideset has no component for takes the classes of the component beside it.
- 62fe7c8: Tabs: with the divider on, a `regular` list is full width, so its bottom line runs across the container; the tabs stay left-aligned and the underline still sits under the active tab. `divider={false}` keeps the list fitted to its tabs.
- afde814: New `TextLink` component for a link inside running text: it keeps the sentence's size and weight and adds the primary colour and an underline, always or only on hover and focus (`underline="hover"`); the skills pick it over `LinkButton` for inline links.
- 88deae3: Add `TreeView`, a hierarchy whose levels fold open and shut (files and folders, nested categories), with parts `TreeView.Branch` (a folder: a `TreeView.Row` and a `TreeView.Group`), `TreeView.Item` (a leaf: a `TreeView.Row`), `.Icon`, `.Label` and `.Suffix`, one selected leaf (`value` / `onValueChange`), open branches as state (`expanded` / `onExpandedChange`) and the WAI-ARIA tree keyboard. Skills: `wideset-build` knows when to use it.

## 1.2.0

### Minor Changes

- 5244b33: Match DropdownMenu submenu and radio-item styling to the main menu, tighten separator spacing, let long menus scroll within the viewport with 10px of default edge padding, and portal submenus by default.

### Patch Changes

- 1bc7a15: `Avatar.Group` in a row now rings each avatar in the container colour (2px, 3px from `lg`), so overlapping avatars no longer run into each other. The status notch no longer also cuts into the top and left of that ring or of the `selected` ring.
- 373fdc4: Menus, selects, comboboxes, pickers and `Popup` open and close with a short fade on the motion tokens (no zoom or slide). `Tooltip` zooms by its `--ws-motion-scale-small` token, which reduced motion flattens. The `MultiSelect` tag remove button, `Chip.Action` and `Chip.IconButton` no longer shrink on press. Skills: `wideset-craft` states the rule.
- f9ce94c: New `NavigationBar`, the app's top bar: `NavigationBar.Start` for the menu button and logo, `NavigationBar.Nav` with `NavigationBar.Item` page links (`active`, `disabled`, `asChild` for router links) composed from `NavigationBar.Icon` and `NavigationBar.Label`, or `Breadcrumbs` on a nested page, and `NavigationBar.End` with `NavigationBar.Actions` for search, a segmented control and icon actions. The line under it is `divider`, on by default. The skills learn when to use it over a `Sidebar`.
- b0c6b8d: `ToastProvider`, `DatePicker` and `TimePicker` no longer read the clock while rendering, so `next build` passes in an app with `cacheComponents` on, which is what `create-next-app` now generates. `Calendar` shown directly on a page and `DateRangePicker` with `defaultDatePreset` still need today's date: pass `today` or wrap them in `<Suspense>`.
- bfc8710: The notes shadcn prints for the stylesheet items no longer assume Vite: they name the app entry point for Next.js too. The setup skill covers an app's own global CSS: a `*` reset outside a cascade layer, and colors switched on `prefers-color-scheme`.
- 9c5f813: The default visual direction is named once, in the directions pattern; `wideset-build`, `wideset-craft` and the AppShell specs point there instead of repeating it.

## 1.1.0

### Minor Changes

- 83e55d6: Card's lines under the header and above the footer are optional: `<Card divider>` draws them, and they are off by default, matching Figma's new `Divider` property. Without them the header→content and content→footer gaps are the content's 20px padding. `Card.Description` now sits 2px under `Card.Title` (was 8px), matching Figma's Gap/2, so the title and description read as one unit.
- f19e0d5: `wideset-craft` defaults to 32px controls (`size="sm"`; 40px is the comfortable mode on request), budgets status colour to states that need action, ranks text by `strong` against `subtle`, keeps list rows to a title and one metadata line, and marks a selected row like the active Sidebar item. `wideset-build` keeps `LinkButton` out of rows of buttons.
- f19e0d5: `wideset-craft` and the typography foundation follow the new scale: a title's size follows its container. The page title stays `typography-title-md` (32px), card and section titles are `typography-subtitle-xs` (16px), KPI figures `typography-title-md` and the one figure a page is about `typography-title-lg` (40px).
- c4784ac: The visual directions pattern and starting points. The pattern names the four surrounds a Wideset app can have (Inset, the default, Flat, Frame and Canvas), each one `<AppShell direction>`, and `wideset-build` now starts a new app by picking one and copying the closest whole screen from the docs' Starting points (`wideset.co/blocks`), with a new sign-in and sign-up pattern for the screens before the app. `wideset-craft` defaults to 32px controls, sizes an icon button by the controls beside it, ranks text by strong vs subtle, budgets status colour, draws a selected row like the active Sidebar item and makes Gantt-style rows whole-row targets.

### Patch Changes

- 6c8bcbc: The app-shell pattern, the colour, elevation and token specs and `wideset-craft` now put the page (`main`) on `bg-ws-static-foreground`, the same white as the `Sidebar` beside it, as in Figma; the grey `bg-ws-static-background` is the ground behind content blocks, not the page.
- 6c8bcbc: `wideset-craft`: nothing under `gap-ws-3` between text; a rail or aside you compose is `w-[20rem]` (never under 18rem) and padded like the page, so nothing touches its edge; the review checklist asks for both. The quick reference now says the page is white, like the `Sidebar` beside it.
- 6e446a5: wideset-craft: a page has at most one row of Tabs in its flow; a second switch goes inside a card, becomes a SegmentedControl, or is dropped.
- c4784ac: New `Illustration`: Figma's line drawings (`calendar`, `computer`, `folder`, each drawn at `lg` 240px and `sm` 140px) for empty states, first runs and announcements. Lines follow the text colour and the accent the primary fill, so dark mode and a rebrand recolour them; decorative unless it gets a `title` or an `aria-label`.
- 8f467b6: `wideset init` adds variable Inter as the page font by default; `--no-font` keeps your own.
- 3a311cc: Only free-standing buttons shrink on press; split buttons, selects, date pickers, filter buttons, tabs, chips, list rows, tiles and calendar days no longer scale when clicked. The `wideset-craft` motion reference says so.
- 6c8bcbc: `Select` and `MultiSelect` with `preset="ghost"` read as a value: its arrow shows only while the field is hovered, focused or open (always on touch screens), and a prefix sits beside the value with no divider. Bordered selects are unchanged. The Select and MultiSelect specs say so.
- 7d4fa5e: The setup skill no longer registers `@wideset` in `components.json`: Wideset is in shadcn's registry index, so `npx shadcn add @wideset/button` works without it.
- 6c8bcbc: `Sidebar` lines its parts up on one right edge: a scrollable section ends where the header and footer end, and a collapsible group row built on a `<button>` reads left-aligned. New `Sidebar.Item` `suffix` for a count or badge on the row's edge, and `Sidebar.Footer` (named export `SidebarFooter`) for the bottom area.
- 6c8bcbc: `Sidebar.Item` takes `nested` for a child of the item above (Figma `Nesting=Level 1`): indented so its icon starts under the parent's label, with no guide line.
- c4784ac: `Sidebar.Item` takes `suffixOnHover`, which shows a keyboard shortcut in `suffix` only on hover and keyboard focus, keeping its space. The Sidebar spec and `wideset-craft` add the sidebar's trailing edge (suffixes, a section's "+" and the header arrows end on one right edge), shortcut hints, and how starting points behave on windows wider than 1440px.
- 100501d: New `Spreadsheet`: a dense grid people work through cell by cell, with 32px or 40px rows, grid lines on every cell, a pinned header and row numbers, and arrow-key navigation around one selected cell. The skills add its good practices and a dense-data pattern.
- 963d7a5: `Switch`: `className` now lands on the switch control, the same element as `ref` and the other props, and the new `wrapperClassName` styles the row around it. `label` and children are mutually exclusive in the types. `Switch.Description` (`SwitchDescription`) adds supporting text under a composed label and is announced as the switch's description (`aria-describedby`, merged with a caller's value).
- 2bbbd4c: The specs say when to add `ws-scrollbar` to an element that scrolls.
