# @wideset/react

## 1.3.0

### Minor Changes

- 93689de: `InlineAlert` and `SystemAlert` have one way to write their content, the parts, and the parts now work when passed from a React Server Component, wrapped in your own component or loaded with `React.lazy`: the alert lays them out by `data-slot` instead of reading its children. `InlineAlert.Title`, `InlineAlert.Message` and `SystemAlert.Message` render their own `span`, take `className` and other props (`id`, `aria-*`, `data-*`) and forward `ref`; both `Action` parts forward `ref` too.
- 7cc091f: `AppShell`: add `AppShell.Header`, a sticky page bar for `AppShell.Trigger` (the sidebar's toggle), breadcrumbs and `AppShell.Actions`.
- 62fe7c8: New `Count`: how many items sit behind a label (a tab, a list group, a section heading, a filter). By default it is the plain grey number read with the label before it; `contained` draws it in a 24px outlined pill, for a count beside an icon or on its own.
- 656e235: `DateRangePicker`: week presets now start on the calendar's first day of the week, so the default en-US locale without `weekStartsOn`, `ISOWeek` or `broadcastCalendar` counts "This Week" from Sunday (pass `weekStartsOn={1}` to keep Monday). After a complete range, the next click starts a new range instead of moving an end of the old one; `selected={null}` clears a controlled range; an uncontrolled preset's name shows only while the range still matches that preset. The registry item now installs `react-day-picker` 9.14 or later.
- 0a4cbfe: Every `icon` prop except `Avatar`'s now also takes an element, and so do `ActionTile`'s `entity` and `TreeView.Icon`'s `expandedIcon`: `icon={<RiCheckLine />}`, besides the component `icon={RiCheckLine}`. Both get the part's size, colour and `aria-hidden`; props written on the element, other than event handlers, win over the part's. Use the element in a React Server Component, where passing the component fails `next build` with "Functions cannot be passed directly to Client Components". `Avatar` and `Avatar.Icon` are unchanged: their `icon` takes any node, so pass the element there. `Sidebar.Item`'s icon is now `aria-hidden` like every other part's. The new `IconSource` type names what these props accept.
- 837736e: `ProgressStepper.Step` works in a Server Component and inside a component of your own: it reads the active step, the connecting line and `onStepChange` from the stepper instead of being cloned. A composed step now also takes `status` and `orientation` from the stepper, so `step` and `title` are enough. A `status` or `orientation` set on the step still wins.
- 5fa1d83: Wideset supports React 19.2 and later only: `react` and `react-dom` peer dependencies are now `^19.2.0`. On React 18 refs to many components did not reach their element. Components installed from the registry no longer use `lib/wideset/useIsomorphicLayoutEffect.ts`: after updating them, you can delete that file.
- 1e7e03d: Every component takes `ref` as a regular prop (React 19) instead of through `forwardRef`, and every component that renders an element now puts the ref on it. New: `Calendar` (its root), `Avatar.Agent`, `Avatar.Icon`, `Avatar.Image`, `Avatar.Initials`, `Avatar.Status`, `MultiSelect.Option`, `MultiSelect.Value`, `FileUpload.Dropzone` (merged with `zoneProps.ref`), `FileUpload.Trigger`, `Select.Search` and `TextInput.Icon`; `StatusBadge.Icon` already put it there and now accepts it in its type. `Button.TruncatedText` takes span props (`className`, `ref`, …) like the other parts.
- fb5a2fd: New `Shortcut` component shows the keyboard shortcut for an action, one `Shortcut.Key` per key (`⌘ ⇧ ⌥ ⌃` read by name, `↵ ↑ ↓ ← →` drawn as icons), in a `strong` cap or `weak` inline, with an `inverse` variant for dark surfaces such as Tooltip; `useModifier()` gives the shortcut modifier for the user's platform (`⌘` on Apple devices, `Ctrl` elsewhere); the skills know when to use it.
- e21d59d: `Sidebar` gains collapsible groups: `Sidebar.Group` (`SidebarGroup`; `open` / `defaultOpen` / `onOpenChange`) folds the rows in its `Sidebar.GroupContent` (`SidebarGroupContent`) under a head, either a `Sidebar.Item` with a `Sidebar.GroupTrigger` (`SidebarGroupTrigger`) chevron beside it or a `<Sidebar.SectionHeader collapsible>`. Both toggles are buttons with `aria-expanded`; collapsed, the rail hides an item group's chevron and rows and keeps a collapsible section's chevron.
- 61f38df: **Breaking:** `Sidebar.Section` no longer hides itself by reading its children: to show a section in one mode only, wrap the whole section in `Sidebar.Expanded` or `Sidebar.Collapsed`, and render it conditionally when it may have no content (migration below). The section now works the same when its parts are rendered by your own component or written in a React Server Component.
- 613e45f: Style Sidepanel's default close button, keep header actions clear of titles, and allow a custom portal container.
- 62fe7c8: Tabs: with the divider on, a `regular` list is full width, so its bottom line runs across the container; the tabs stay left-aligned and the underline still sits under the active tab. `divider={false}` keeps the list fitted to its tabs.
- f201a5b: `TextInput`: an `onChange` on `TextInput.Input` no longer blocks typing; `value`, `disabled` and `readOnly` go on `TextInput` only.
- afde814: New `TextLink` component for a link inside running text: it keeps the sentence's size and weight and adds the primary colour and an underline, always or only on hover and focus (`underline="hover"`); the skills pick it over `LinkButton` for inline links.
- 88deae3: Add `TreeView`, a hierarchy whose levels fold open and shut (files and folders, nested categories), with parts `TreeView.Branch` (a folder: a `TreeView.Row` and a `TreeView.Group`), `TreeView.Item` (a leaf: a `TreeView.Row`), `.Icon`, `.Label` and `.Suffix`, one selected leaf (`value` / `onValueChange`), open branches as state (`expanded` / `onExpandedChange`) and the WAI-ARIA tree keyboard. Skills: `wideset-build` knows when to use it.

### Patch Changes

- 7e212b7: `Button` and `Breadcrumbs.Item` give their text the 2px inset in CSS instead of wrapping string children, so text from another component (`<Trans id="save" />`) is spaced like text written directly. The look does not change.
- caaa14a: `Calendar` names the month in its header and month grid in `locale` (the grid's `monthGridLabels.months` still wins) and follows `formatters.formatMonthDropdown` and `formatYearDropdown` in its header and year grid, keeps the month and year grids open when the page re-renders, and stops its arrows and its month and year grids at `startMonth` and `endMonth` (or the deprecated `fromMonth`, `toMonth`, `fromYear` and `toYear`), leaving the controls at a bound focusable.
- dbd312e: `Calendar` with `numberOfMonths` above 1: a month or year picked in a later month's header now shows in that header (it showed in the first one), and each header disables the months it cannot show within `startMonth` and `endMonth`. With `timeZone` set to a zone other than the browser's, a picked month or year no longer lands one month off.
- 45c2c09: `Calendar` and `DateRangePicker` with `defaultDatePreset` prerender under Next.js `cacheComponents`. Today now comes from the viewer's browser after hydration, so it is in their time zone (or in `timeZone`, when set) and moves on at midnight. Until hydration, a calendar with no month to show renders an empty grid; after that it stays on the month it opened on until the user navigates. Pass `today` when the server knows the viewer's date.
- a0c8ebe: `Calendar` with `timeZone`: `startMonth`, `endMonth`, `fromMonth`, `toMonth`, `fromYear` and `toYear` are now read in that zone. The first or last month of the range is no longer disabled by mistake, and every month you can pick is the month shown. A plain `Date` bound counts as the month it falls in in `timeZone`; pass a `TZDate` to name a month in that zone. The calendar also opens on the month its `defaultMonth`, `selected` or `today` date falls in there; a plain `Date` could open the month before it.
- 0c2e7af: The clear button in `Select`, `MultiSelect` and `ComboBox` takes the `IconButton` radius for its size instead of a circle, as in Figma (6px in a small field, 8px in a medium or large one); in `TextInput.ClearButton` and `Search` it is 6px in a small field (was 8px).
- 05f005d: Components keep their styles when an app without Tailwind imports `@wideset/react/styles` and `@wideset/react/preflight` from a CSS file. Vite put the browser reset after the component classes, so buttons, fields and cards lost their background, padding and radius. Both stylesheets now start with the full layer order, so the import order no longer matters.
- 4a099f2: `TextInput.Input`, `.Button`, `.IconButton`, `.Icon` and `.ClearButton` are typed again in the published types instead of `any`, so `next build` no longer fails on an untyped `event` parameter and unknown props are errors. `MultiSelect.Content`'s `position` prop is typed again too.
- fe498cc: When updating an existing registry install with `--overwrite`, update imports from parent component files to use the file named after each export: `ComboBoxIcon`, `ComboBoxPrefix`, `ModalTrigger`, `MultiSelectContent`, `MultiSelectGroup`, `MultiSelectLabel`, `MultiSelectSeparator`, `MultiSelectTrigger`, `SelectGroup`, `SelectItemIndicator`, `SelectItemText`, `SelectValue`, `StatusModalClose`, `StatusModalTrigger`, `TooltipPortal`, and `TooltipTrigger`. Imports from `@wideset/react` still work as before.
- 6ec0008: Render breadcrumbs inside React fragments as separate list items with the expected separators and current-page state.
- c6bbcdb: Fix FormField spacing for checkbox and radio groups and horizontal helper text, and skip the empty label row for self-labelled controls.
- e87ba2d: An icon passed as an element from a Server Component, `icon={<RiAddLine />}`, no longer crashes the page in a production Next build. When the server payload grows past a few KB, React sends the element as a lazy reference, which every `icon` prop now renders.
- 8ab918d: DropdownMenu, Select, MultiSelect and the Toast container keep the classes of their menu surface, list, search field and screen position in their variants files instead of inline, with no change to how they look.
- 0568ac5: `DatePicker` and `DateRangePicker` with a `timeZone` west of the browser's now highlight the selected day or range; they highlighted the day before, and clicking that day cleared the `DatePicker`.
- 441aa5d: Link the `RadioButton` `description` prop and `RadioButton.Description` to the radio as accessible descriptions, preserving any existing description references.
- f86b000: `Select`, `MultiSelect` and `Pagination.Numbers` forward their `ref` (to the trigger button, and to the page numbers row). A passed ref no longer replaces the one they use internally, so focus still returns to the trigger after clearing.
- 57a1a08: `Select` with a search field (`hasSearch` or `Select.Search`) keeps the field usable from the keyboard: the field has focus when the list opens, so ArrowDown goes to the first option (with `Select.Search` it skipped to the second); typing on an option goes into the field instead of jumping by typeahead; ArrowUp on the first option and Shift+Tab return to the field; and `Select.Search` keeps focus while typing when a value is selected.
- 0b5aec0: Prevent Popup from flashing after its close animation and keep persistent popups open on Escape and outside interactions even with custom handlers.
- 6630074: `Switch` points `aria-describedby` at its `Switch.Description` in server-rendered HTML even when the description is rendered by your own component or written in a React Server Component; before, it was linked only after hydration. A description given its own `id` is linked after hydration; pass the same id as `aria-describedby` on the switch to link it in the server HTML too.
- 009ad64: `TextInput.Prefix` and `TextInput.Suffix` choose their inset from the parts they hold in CSS, so a `TextInput.Button`, `TextInput.IconButton` or `TextInput.ClearButton` rendered by your own component or written in a React Server Component gets the same inset as one placed directly (before, a text button there took the icon inset). An affix holding a clear button next to an icon now takes the icon inset while the field is empty and the clear button is hidden. Pass `content` to fix the inset yourself.
- 8946d1f: Show a neutral image fallback when images or logos in `FileItem.Thumbnail` fail to load, preserving alternative text and retrying when the source changes.
- e1633c6: `@wideset/react/styles` no longer ships unprefixed classes that no component uses (`.collapse`, `.container`, `.table`, `.rounded`, …). They changed elements of an app that uses the same names: the links in a Bootstrap 5 navbar disappeared. Classes that appear only in the documentation and its examples (`w-[20rem]`, `gap-x-ws-8`, …) are gone too; to use such classes in your own code, generate them with your own Tailwind build and `@wideset/react/theme`.
- 4b83863: `Avatar.Group` and `FormField` now work when their parts are wrapped in a component of your own. Grouped avatars keep distinct colours and their stacking, with any number of avatars. `FormField` now links every Wideset control inside it, wrapped or not, to its helper and error text and marks it invalid while an error shows; before, only its direct child was linked. A plain element such as a `<div>` that is FormField's only child still takes the link itself, and the controls inside it are not linked. Controls inside a popup, modal, sidepanel or menu opened from the field are not linked.

## 1.2.0

### Breaking changes

- **Button:** `Button.Icon` and `SplitButton.Icon` use SVG event types and reject `children`. Update explicitly typed handlers to `SVGSVGElement`, use `className` for the icon color, and put any label beside the icon:

  ```tsx
  // Before
  const onIconClick: MouseEventHandler<HTMLDivElement> = (event) => log(event.currentTarget.id);

  // After
  const onIconClick: MouseEventHandler<SVGSVGElement> = (event) => log(event.currentTarget.id);
  ```

- **Card, Modal, Popup, Sidepanel, StatusModal:** these surfaces set their own text color (`text-ws-static-base`) next to their background, and so do the pop-ups built on `Popup` (`ComboBox`, `DatePicker`, `DateRangePicker`, `FilterButton`). `Card` does it when it is bordered. Their content no longer takes the color of the page or of a wrapper, which made it unreadable on a page with light text, such as the `create-next-app` template when the system is dark. If you relied on the inherited color, set it on the surface itself:

  ```tsx
  // Before: the card's content took the wrapper's color
  <div className="text-ws-static-strong">
    <Card>
      <Card.Content>Three invoices are due this week.</Card.Content>
    </Card>
  </div>

  // After: set it on the surface
  <Card className="text-ws-static-strong">
    <Card.Content>Three invoices are due this week.</Card.Content>
  </Card>
  ```

- **Divider:** no longer accepts `children` in its props type. Children were accepted by TypeScript but ignored at runtime. Use the `text` prop for the optional label:

  ```tsx
  // Before: accepted by TypeScript, but the label was not rendered
  <Divider>or</Divider>

  // After
  <Divider text="or" />
  ```

- **DropdownMenu:** `DropdownMenu.SubTrigger` and `DropdownMenu.RadioItem` include a chevron and a checkmark, respectively. If you supply your own indicator, pass a single custom row through `asChild`:

  ```tsx
  // Before
  <DropdownMenu.RadioItem value="asc">
    <DropdownMenu.ItemIndicator aria-hidden>✓</DropdownMenu.ItemIndicator>
    Ascending
  </DropdownMenu.RadioItem>

  // After
  <DropdownMenu.RadioItem value="asc" asChild>
    <div>
      <DropdownMenu.ItemIndicator aria-hidden>✓</DropdownMenu.ItemIndicator>
      Ascending
    </div>
  </DropdownMenu.RadioItem>
  ```

- **Modal:** `Modal.Close` accepts children only when `asChild` is `true`, and requires a single element in that mode. Use `<Modal.Close />` for the default X. If `asChild` depended on a boolean, choose which form to render:

  ```tsx
  // Before
  <Modal.Close asChild={useCustomClose}>
    <Button>Cancel</Button>
  </Modal.Close>;

  // After
  useCustomClose ? (
    <Modal.Close asChild>
      <Button>Cancel</Button>
    </Modal.Close>
  ) : (
    <Modal.Close />
  );
  ```

- **Spreadsheet:** the grid writes `tabindex="-1"` on its scroll container and on controls in cells. Update DOM snapshots and `userEvent.tab()` tests that expected those controls in the Tab order, and give a scroll container inside a cell `tabIndex={-1}`:

  ```tsx
  <Spreadsheet.Cell>
    <div tabIndex={-1} className="overflow-auto">
      …
    </div>
  </Spreadsheet.Cell>
  ```

### New components

- **NavigationBar:** the app's top bar. `NavigationBar.Start` holds the menu button and logo. `NavigationBar.Nav` holds `NavigationBar.Item` page links (`active`, `disabled`, `asChild` for router links) composed from `NavigationBar.Icon` and `NavigationBar.Label`, or `Breadcrumbs` on a nested page. `NavigationBar.End` with `NavigationBar.Actions` holds search, a segmented control and icon actions. The line under the bar is `divider`, on by default.

### Features

- **Accordion:** triggers are wrapped in semantic headings. `headingLevel` sets the level to match the surrounding section; the default is `3`.
- **Button:** `Button.Icon` and `SplitButton.Icon` forward refs and props such as `onClick`, `style` and `title` to the SVG.
- **DropdownMenu:** long menus scroll within the viewport with 10px of default edge padding, and submenus are portaled by default.
- **Modal:** refs reach the DOM elements of `Modal.Close`, `Modal.Title`, `Modal.Description` and `Modal.Body`.

### Fixes

- **Button:** no extra spacing in labels made of adjacent text and numbers.
- **DatePicker, TimePicker, ToastProvider:** no longer read the clock while rendering, so `next build` passes in an app with `cacheComponents` on, which is what `create-next-app` now generates. `Calendar` shown directly on a page and `DateRangePicker` with `defaultDatePreset` still need today's date: pass `today` or wrap them in `<Suspense>`.
- **Registry:** the notes shadcn prints for the stylesheet items no longer assume Vite: they name the app entry point for Next.js too.
- **Spreadsheet:** Tab leaves the grid without briefly focusing a control in a cell, and Firefox no longer stops on the grid's scroll container.

### Design (Figma parity)

- **Avatar:** `Avatar.Group` in a row rings each avatar in the container color (2px, 3px from `lg`), so overlapping avatars no longer run into each other. The status notch no longer also cuts into the top and left of that ring or of the `selected` ring.
- **DropdownMenu:** submenus and radio items are styled like the main menu, and separators have tighter spacing.
- **LinkButton:** both sizes pad 8 × 4px, so `lg` is 28px tall instead of 32px and `sm` has 8px sides instead of 10px. A focused link's ring has 4px corners instead of 6px, and the box takes the variant's alpha fill.
- **ListItem:** the selected check on rows (`Select` and `ComboBox` options) is 20px in the primary text color instead of 18px in the row's text color.
- **Motion:** menus, selects, comboboxes, pickers and `Popup` open and close with a short fade on the motion tokens (no zoom or slide). `Tooltip` zooms by its `--ws-motion-scale-small` token, which reduced motion flattens. The `MultiSelect` tag remove button, `Chip.Action` and `Chip.IconButton` no longer shrink on press.
- **Select:** `Select` and `MultiSelect` end the field as Figma does: the arrow and the clear button are 24 / 32 / 40px icon buttons side by side, 4px from the right edge, one text inset (12 / 16 / 16px) after the value, with a 20px arrow at `lg` (it was 16px). This applies to the Border and Ghost presets, and so to `TimePicker` and the rows-per-page field in `Pagination`, which use `Select`; that field is 80px wide (it was 72px), so a three-digit value still fits. `MultiSelect` sets its tags 4 / 8 / 8px from the edge, so two tags fit on one line next to the clear button again. `MultiSelect` no longer passes `hasClearButton` to `MultiSelectValue`; the prop stays for custom compositions that put their own clear button over the value.

## 1.1.0

### Breaking changes

- **Card:** the lines under the header and above the footer are off by default. Add `divider` to keep them, for example on a card with a table, a list or a footer of actions:

  ```tsx
  <Card divider>…</Card>
  ```

- **Chip:** the root is a passive container: it no longer has a button role, a tab stop or keyboard activation. Move the main action to `Chip.Action` and the text to `Chip.Label`. For removal, add a sibling `Chip.IconButton` with an accessible name and your own handler:

  ```tsx
  // Before
  <Chip onClick={applyFilter}>
    <Chip.Icon icon={RiMapPinLine} />
    Warsaw
  </Chip>

  // After
  <Chip>
    <Chip.Action onClick={applyFilter}>
      <Chip.Icon icon={RiMapPinLine} />
      <Chip.Label>Warsaw</Chip.Label>
    </Chip.Action>
    <Chip.IconButton aria-label="Remove Warsaw" onClick={removeFilter} />
  </Chip>
  ```

- **FormField:** the label's info tooltip opens from a `<button>` (`data-slot="field-label-tooltip"`) instead of a focusable `<svg>`, and a required control's accessible name no longer ends with `*`. `[data-slot=field-label]` now matches the `<label>` itself; the row around it is `[data-slot=form-field-label-row]`. Update tests and styles that target the old elements. If you installed from the registry, run `npx wideset add form-field --overwrite` to get the new `field-label` parts.
- **IconButton:** requires `aria-label` or `aria-labelledby`, also with `asChild` and in `TextInput.IconButton` and `Toast.IconAction`. `IconButton.Icon`, `IconButtonIcon` and `IconButtonIconProps` are removed: pass the icon through the `icon` prop (inside a regular Button use `Button.Icon`):

  ```tsx
  // Before
  <IconButton icon={RiCloseLine} />

  // After
  <IconButton icon={RiCloseLine} aria-label="Close" />
  ```

- **ProgressBar:** is composed from parts. `variant` is renamed to `status`; `label`, `description`, `fixedWidth` and `getValueLabel` are removed. `className` and `ref` reach the root column instead of the track; style the track through `ProgressBar.Track`. A `type="circle"` bar shows its percentage only with `<ProgressBar.Value />`:

  ```tsx
  // Before
  <ProgressBar value={65} label="Uploading assets" description="12 of 18 files uploaded" />

  // After
  <ProgressBar value={65}>
    <ProgressBar.Header>
      <ProgressBar.Label>Uploading assets</ProgressBar.Label>
      <ProgressBar.Value />
    </ProgressBar.Header>
    <ProgressBar.Track />
    <ProgressBar.Description>12 of 18 files uploaded</ProgressBar.Description>
  </ProgressBar>
  ```

- **SegmentedControl:** behaves as a radio group. `rovingFocus` on the root and `name` on items are removed: set `name` on the group. Arrow keys select the focused item and Enter no longer activates it. Track changes with `onValueChange`, not item click handlers. Selectors use `data-state="checked"` / `"unchecked"` instead of `"on"` / `"off"`:

  ```tsx
  // Before
  <SegmentedControl rovingFocus defaultValue="list">
    <SegmentedControl.Item name="view" value="list">List</SegmentedControl.Item>
  </SegmentedControl>

  // After
  <SegmentedControl name="view" defaultValue="list">
    <SegmentedControl.Item value="list">List</SegmentedControl.Item>
  </SegmentedControl>
  ```

- **Switch:** `className` styles the switch control (the same element as `ref`); move row layout classes to the new `wrapperClassName`. Passing both `label` and children is a type error. `SwitchProps` is a union, so extend it with a type alias, not an interface:

  ```tsx
  // Before
  <Switch className="w-full justify-between" label="Email notifications" />;
  interface SettingProps extends SwitchProps {
    hint?: string;
  }

  // After
  <Switch wrapperClassName="w-full justify-between" label="Email notifications" />;
  type SettingProps = SwitchProps & { hint?: string };
  ```

- **Table:** an ordinary table no longer gets `tabIndex={-1}`. To keep programmatic focus, set it yourself: `<Table tabIndex={-1}>`. An explicit `tabIndex` also overrides the sticky table's default of `0`.
- **Tabs:** `Tabs.Item.active` is removed. Control the selection on the root with `value` and `onValueChange` (or `defaultValue`):

  ```tsx
  // Before
  <Tabs.Item value="billing" active={selectedTab === 'billing'}>Billing</Tabs.Item>

  // After
  <Tabs value={selectedTab} onValueChange={setSelectedTab}>
    <Tabs.List>
      <Tabs.Item value="billing">Billing</Tabs.Item>
    </Tabs.List>
  </Tabs>
  ```

- **Typography:** the type scale follows Figma's renamed text styles: titles are 24/32/40px and subtitles 16/18/20px. `typography-subtitle-lg` and the 48–72px display sizes are removed, and the `title-*` and `subtitle-*` classes change size. `Card.Title` is 16px (was 20px), Modal, Popup and StatusModal titles 18px (was 20px) and the Sidepanel title 20px (was 24px). Migrate by role:

  | Old class (size)                                     | New class (size)                                                    |
  | ---------------------------------------------------- | ------------------------------------------------------------------- |
  | `typography-subtitle-lg` (32)                        | `typography-title-md` (32): page heading                            |
  | `typography-subtitle-md` (24), heading or key figure | `typography-title-sm` (24) for a heading, `title-md` (32) for a KPI |
  | `typography-subtitle-md` (24), side panel title      | `typography-subtitle-md` (20)                                       |
  | `typography-subtitle-sm` (20)                        | `typography-subtitle-sm` (18)                                       |
  | `typography-subtitle-xs` (18)                        | `typography-subtitle-xs` (16)                                       |
  | `typography-title-lg` / `-md` / `-sm` (72 / 56 / 48) | `typography-title-lg` (40) for the one figure a page is about       |

### New components

- **AppShell:** the full-height frame a screen sits in, with `AppShell.Main` (`AppShellMain`) for the page. `direction="inset" | "flat" | "frame" | "canvas"` sets the window background, the page's look and the surface of a `Sidebar` inside it.
- **Illustration:** Figma's line drawings (`calendar`, `computer`, `folder`, at `lg` 240px and `sm` 140px) for empty states, first runs and announcements. They follow the text and primary colours, so dark mode and a rebrand recolour them.
- **Spreadsheet:** a dense grid people work through cell by cell, with 32px or 40px rows, grid lines, a pinned header, row numbers and arrow-key navigation around one selected cell.

### Features

- **Chip:** new `Chip.Action`, `Chip.Label` and `Chip.IconButton` parts (also `ChipAction`, `ChipLabel`, `ChipIconButton`) for independent main and removal actions.
- **FormField:** the tooltip trigger is a real `<button>` named by `tooltipAriaLabel` ("More information" by default), and `suffix` sits inside the label, so "(optional)" is part of the control's accessible name.
- **ProgressBar:** parts `ProgressBar.Header`, `.Label`, `.Value`, `.Track` and `.Description` (also exported by name), `formatValue(value, max)` and `asChild`. The label names the bar and the description describes it.
- **Select, MultiSelect:** with `preset="ghost"` the field reads as a value: the arrow shows only on hover, focus or open, and a prefix sits beside the value without a divider.
- **Sidebar:** `surface="page" | "tinted" | "frame"`, which follows the `AppShell` direction by default; `Sidebar.Footer` (`SidebarFooter`); `Sidebar.Item` `suffix` for a count or badge, `suffixOnHover` for a shortcut shown on hover and focus, and `nested` for a child of the item above.
- **Styles:** `font-ws-mono` (IBM Plex Mono with system fallbacks) for code and terminals; `decoration-ws-*` utilities for text decoration colours; `ws-scrollbar` on an element, or `ws-scrollbars` on `<html>`, to match Wideset's scrollbars.
- **Switch:** `Switch.Description` (`SwitchDescription`) for supporting text under a composed label, announced as the switch's description.
- **Table:** `Table.CellDescription` (`TableCellDescription`), a quieter second line under a cell's label.
- **Tabs:** `Tabs`, `Tabs.List`, `Tabs.Item` and `Tabs.Label` forward `ref`.

### Fixes

- **Avatar:** an icon avatar no longer announces "Default User Icon"; `aria-label` names it, with its `status` added. A clickable icon avatar warns in the console without `aria-label`. `Avatar` and `Avatar.More` with `onClick` show the focus ring only on keyboard focus.
- **Calendar:** with `today` set and nothing selected it opens on the month of `today` (also in DatePicker and DateRangePicker); with `mode="multiple"` on the earliest selected date.
- **Card:** in a grid track or a flex row a card no longer grows to fit wide content; a table in `Card.Content` scrolls inside it.
- **Checkbox, RadioButton:** keep the checked fill on keyboard focus.
- **DateRangePicker:** in controlled mode the first click of a range is no longer dropped; `presetLabels` also labels the trigger while a preset is active; presets count from the `today` prop.
- **FilterButton:** the list stays where it opened while you tick options, and a long selected value ends with an ellipsis.
- **Modal, StatusModal, Sidepanel:** no browser focus ring around the whole dialog when the dialog itself takes focus.
- **MultiSelect, FilterButton:** the lists stop at the room left in the window and scroll, as Select and ComboBox do.
- **RadioButton, Pagination, Tabs:** arrow-key navigation and focus fixed; SegmentedControl and Tabs show keyboard focus.
- **ScrollArea:** `onScroll` is attached to the scrolling viewport, so it receives scroll events and `event.currentTarget` gives the scroll position.
- **Select:** a long value stays on one line and ends with an ellipsis (also in MultiSelect, ComboBox, Timepicker and Pagination).
- **StatusBadge:** an icon with bare text keeps its label padding instead of collapsing to an icon-sized square.
- **Styles:** `@wideset/react/styles` is about 32 KB smaller: it no longer carries classes only the blocks use.
- **Table:** no unintended focus after a row click; sticky tables stay keyboard-scrollable with a Wideset focus outline. `Table.Foot` with several rows draws its top line once.
- **Toast:** an expanded toast renders every `Toast.Action`; a basic toast keeps one and warns when given more.

### Design (Figma parity)

- **Avatar:** initials show one letter at `xs` and `sm`.
- **Buttons and controls:** only free-standing buttons shrink on press, also not when used as popup triggers. Split buttons, selects, pickers, tabs, chips, list rows, tiles and calendar days don't scale.
- **Card:** `Card.Description` sits 2px under `Card.Title` (was 8px).
- **Colours:** body text (`--ws-static-text-base`) is neutral-800 in light mode (was neutral-900); the neutral fill (`--ws-semantic-fill-neutral`, neutral StatusBadge and SystemAlert) is 8% black in light mode (was 12%).
- **ComboBox:** the clear button sits right before the arrow.
- **FilterButton:** 4px more between the value and the clear button at the small size.
- **SegmentedControl:** unselected icon colour and selection fill.
- **Select, ComboBox:** the list opens 4px below the field (was 13px and 9px).
- **Sidebar:** parts line up on one right edge; a collapsed sidebar keeps every part on the rail's centre line, cuts section headers short and draws the unfold icon.
- **Scrollbars:** match ScrollArea in AppShell.Main, ComboBox, FilterButton, Modal.Body, Select, Spreadsheet, Textarea and every block.
- **Table:** a sortable column that is not sorted shows quiet up-down arrows.
- **Thumbnail:** PDF thumbnails use the Pink Strong token.

## 1.0.0

First public release.
