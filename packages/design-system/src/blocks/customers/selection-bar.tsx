import { RiCloseLine, RiDeleteBinLine, RiDownloadLine, RiUserSharedLine } from '@remixicon/react';
import { ActionBar, Button, DropdownMenu, IconButton, ListItem, Tooltip } from '@wideset/react';
import { type RefObject, useLayoutEffect, useRef } from 'react';

import { type OwnerId, OWNERS } from './data';
import { PersonAvatar } from './person-avatar';

/** Focuses `target`, or `fallback` when the target is gone or disabled because the list is empty. */
export function focusOr(target: HTMLElement | null, fallback: HTMLElement | null) {
  target?.focus();
  if (document.activeElement !== target) fallback?.focus();
}

/**
 * The actions on the selected rows, floating over the page while anything is selected. When an
 * action empties the selection, focus goes back to the table's header checkbox instead of
 * falling to the top of the page with the closing bar.
 */
export function SelectionBar({
  count,
  returnFocusRef,
  fallbackFocusRef,
  onClear,
  onAssign,
}: {
  count: number;
  returnFocusRef: RefObject<HTMLElement | null>;
  /** Where focus goes when the list has nothing left to select: the page title. */
  fallbackFocusRef: RefObject<HTMLElement | null>;
  onClear: () => void;
  onAssign: (owner: OwnerId) => void;
}) {
  const barRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (count === 0 && barRef.current?.contains(document.activeElement)) {
      focusOr(returnFocusRef.current, fallbackFocusRef.current);
    }
  }, [count, returnFocusRef, fallbackFocusRef]);
  // A menu or panel opened from the bar hands focus back to its button, which closed with the bar.
  const returnFocusIfClosed = (event: Event) => {
    if (count > 0) return;
    event.preventDefault();
    focusOr(returnFocusRef.current, fallbackFocusRef.current);
  };

  return (
    <ActionBar ref={barRef} isOpen={count > 0}>
      <ActionBar.Label>{count} selected</ActionBar.Label>
      <ActionBar.Actions>
        <Tooltip size="sm" arrow={false}>
          <Tooltip.Trigger asChild>
            <ActionBar.Item asChild>
              <IconButton
                icon={RiCloseLine}
                aria-label="Clear selection"
                variant="secondary"
                preset="ghost"
                size="sm"
                onClick={onClear}
              />
            </ActionBar.Item>
          </Tooltip.Trigger>
          <Tooltip.Content>
            <Tooltip.Label>Clear selection</Tooltip.Label>
          </Tooltip.Content>
        </Tooltip>
        <DropdownMenu>
          <DropdownMenu.Trigger asChild>
            <ActionBar.Item asChild>
              <Button variant="secondary" preset="border" size="sm">
                <Button.Icon icon={RiUserSharedLine} />
                Assign owner
              </Button>
            </ActionBar.Item>
          </DropdownMenu.Trigger>
          <DropdownMenu.Content side="top" align="start" onCloseAutoFocus={returnFocusIfClosed}>
            {(Object.keys(OWNERS) as OwnerId[]).map((id) => (
              <DropdownMenu.Item key={id} onSelect={() => onAssign(id)}>
                <ListItem.Prefix>
                  <PersonAvatar size="xs" name={OWNERS[id].name} initials={OWNERS[id].initials} />
                </ListItem.Prefix>
                <ListItem.Content>
                  <ListItem.Label>{OWNERS[id].name}</ListItem.Label>
                </ListItem.Content>
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu>
        <ActionBar.Item asChild>
          <Button variant="secondary" preset="border" size="sm">
            <Button.Icon icon={RiDownloadLine} />
            Export
          </Button>
        </ActionBar.Item>
        <ActionBar.Item asChild>
          <Button variant="danger" preset="border" size="sm">
            <Button.Icon icon={RiDeleteBinLine} />
            Delete
          </Button>
        </ActionBar.Item>
      </ActionBar.Actions>
    </ActionBar>
  );
}
