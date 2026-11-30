---
'@wideset/react': minor
'@wideset/skills': patch
---

ActionBar is composed from parts: `ActionBar.Label` for the text, `ActionBar.Actions` for the raised segment, and `ActionBar.Item` around each control, also available as `ActionBarLabel`, `ActionBarActions` and `ActionBarItem`. `ActionBar.Actions` is a toolbar: Tab enters it once and the arrow keys move between its items. For a tooltip, wrap the item in `Tooltip` and `Tooltip.Trigger asChild`.

**Breaking:** `amountSelected`, `onClose` and `closeAriaLabel` are removed, and the bar has a new floating surface: the static background with the high shadow, the medium container radius, even padding, and rows that wrap within the viewport. Move the count into `ActionBar.Label`, and the close action and the other controls into `ActionBar.Item`s inside `ActionBar.Actions`:

```tsx
// Before
<ActionBar isOpen={count > 0} amountSelected={count} onClose={clear}>
  <IconButton preset="border" variant="danger" size="sm" icon={RiDeleteBinLine} aria-label="Delete" />
</ActionBar>

// After
<ActionBar isOpen={count > 0}>
  <ActionBar.Label>{count} selected</ActionBar.Label>
  <ActionBar.Actions>
    <Tooltip size="sm" arrow={false}>
      <Tooltip.Trigger asChild>
        <ActionBar.Item asChild>
          <IconButton variant="secondary" preset="ghost" size="sm" icon={RiCloseLine} aria-label="Clear selection" onClick={clear} />
        </ActionBar.Item>
      </Tooltip.Trigger>
      <Tooltip.Content>
        <Tooltip.Label>Clear selection</Tooltip.Label>
      </Tooltip.Content>
    </Tooltip>
    <Tooltip size="sm" arrow={false}>
      <Tooltip.Trigger asChild>
        <ActionBar.Item asChild>
          <IconButton variant="danger" preset="ghost" size="sm" icon={RiDeleteBinLine} aria-label="Delete" />
        </ActionBar.Item>
      </Tooltip.Trigger>
      <Tooltip.Content>
        <Tooltip.Label>Delete</Tooltip.Label>
      </Tooltip.Content>
    </Tooltip>
  </ActionBar.Actions>
</ActionBar>
```
