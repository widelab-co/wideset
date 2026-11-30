import {
  RiAddLine,
  RiArchiveLine,
  RiArrowDownSLine,
  RiCloseLine,
  RiDeleteBinLine,
  RiDownloadLine,
  RiFileCopyLine,
  RiFolderTransferLine,
  RiStackLine,
} from '@remixicon/react';
import { ActionBar, Button, DropdownMenu, IconButton, ListItem, Tooltip } from '@wideset/react';
import { type RefObject, useLayoutEffect, useRef } from 'react';

import type { Collection } from './data';

type SelectionBarProps = {
  count: number;
  collections: Collection[];
  /** Where focus goes when an action in the bar empties the selection and the bar closes. */
  returnFocusRef: RefObject<HTMLElement | null>;
  /** Where focus goes when the list has nothing left to select: the page title. */
  fallbackFocusRef: RefObject<HTMLElement | null>;
  onClear: () => void;
  onDownload: () => void;
  onMove: () => void;
  onCopy: () => void;
  onAddToCollection: (collectionId: string) => void;
  onNewCollection: () => void;
  onArchive: () => void;
  onDelete: () => void;
};

/** Focuses `target`, or `fallback` when the target is gone or disabled because the list is empty. */
export function focusOr(target: HTMLElement | null, fallback: HTMLElement | null) {
  target?.focus();
  if (document.activeElement !== target) fallback?.focus();
}

/**
 * What can be done to every selected file at once, floating over the page while anything is
 * selected: take it, put it somewhere, gather it into a collection, put it away. Delete is last
 * and red; it only moves the files to the trash, with Undo in its toast. When an action empties
 * the selection, focus goes back to the table's header checkbox instead of falling to the top
 * of the page with the closing bar.
 */
export function SelectionBar({
  count,
  collections,
  returnFocusRef,
  fallbackFocusRef,
  onClear,
  onDownload,
  onMove,
  onCopy,
  onAddToCollection,
  onNewCollection,
  onArchive,
  onDelete,
}: SelectionBarProps) {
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
        <ActionBar.Item asChild>
          <Button variant="secondary" preset="border" size="sm" onClick={onDownload}>
            <Button.Icon icon={RiDownloadLine} />
            Download
          </Button>
        </ActionBar.Item>
        <ActionBar.Item asChild>
          <Button variant="secondary" preset="border" size="sm" onClick={onMove}>
            <Button.Icon icon={RiFolderTransferLine} />
            Move
          </Button>
        </ActionBar.Item>
        <ActionBar.Item asChild>
          <Button variant="secondary" preset="border" size="sm" onClick={onCopy}>
            <Button.Icon icon={RiFileCopyLine} />
            Copy
          </Button>
        </ActionBar.Item>
        <DropdownMenu>
          <DropdownMenu.Trigger asChild>
            <ActionBar.Item asChild>
              <Button variant="secondary" preset="border" size="sm">
                <Button.Icon icon={RiStackLine} />
                Add to collection
                <Button.Icon icon={RiArrowDownSLine} />
              </Button>
            </ActionBar.Item>
          </DropdownMenu.Trigger>
          <DropdownMenu.Content
            side="top"
            align="start"
            className="w-[14rem]"
            onCloseAutoFocus={returnFocusIfClosed}
          >
            {collections.map((collection) => (
              <DropdownMenu.Item
                key={collection.id}
                onSelect={() => onAddToCollection(collection.id)}
              >
                <ListItem.Prefix>
                  <RiStackLine className="size-ws-9" />
                </ListItem.Prefix>
                <ListItem.Content>
                  <ListItem.Label>{collection.name}</ListItem.Label>
                </ListItem.Content>
              </DropdownMenu.Item>
            ))}
            <DropdownMenu.Separator />
            <DropdownMenu.Item onSelect={onNewCollection}>
              <ListItem.Prefix>
                <RiAddLine className="size-ws-9" />
              </ListItem.Prefix>
              <ListItem.Content>
                <ListItem.Label>New collection</ListItem.Label>
              </ListItem.Content>
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu>
        <ActionBar.Item asChild>
          <Button variant="secondary" preset="border" size="sm" onClick={onArchive}>
            <Button.Icon icon={RiArchiveLine} />
            Archive
          </Button>
        </ActionBar.Item>
        <ActionBar.Item asChild>
          <Button variant="danger" preset="border" size="sm" onClick={onDelete}>
            <Button.Icon icon={RiDeleteBinLine} />
            Delete
          </Button>
        </ActionBar.Item>
      </ActionBar.Actions>
    </ActionBar>
  );
}
