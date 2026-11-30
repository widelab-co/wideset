import { RiArchiveLine, RiCloseLine, RiDownloadLine, RiFolderTransferLine } from '@remixicon/react';
import { ActionBar, Button, IconButton, Tooltip } from '@wideset/react';
import { type RefObject, useLayoutEffect, useRef } from 'react';

type SelectionBarProps = {
  count: number;
  /** Where focus goes when an action in the bar empties the selection and the bar closes. */
  returnFocusRef: RefObject<HTMLElement | null>;
  /** Where focus goes when the list has nothing left to select: the page title. */
  fallbackFocusRef: RefObject<HTMLElement | null>;
  onClear: () => void;
  onDownload: () => void;
  onMove: () => void;
  onArchive: () => void;
};

/** Focuses `target`, or `fallback` when the target is gone or disabled because the list is empty. */
export function focusOr(target: HTMLElement | null, fallback: HTMLElement | null) {
  target?.focus();
  if (document.activeElement !== target) fallback?.focus();
}

/**
 * What can be done to every selected file at once, floating over the page while anything is
 * selected: take it, put it somewhere, or put it away. Move opens the dialog. When an action
 * empties the selection, focus goes back to the table's header checkbox instead of falling to
 * the top of the page with the closing bar.
 */
export function SelectionBar({
  count,
  returnFocusRef,
  fallbackFocusRef,
  onClear,
  onDownload,
  onMove,
  onArchive,
}: SelectionBarProps) {
  const barRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (count === 0 && barRef.current?.contains(document.activeElement)) {
      focusOr(returnFocusRef.current, fallbackFocusRef.current);
    }
  }, [count, returnFocusRef, fallbackFocusRef]);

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
          <Button variant="secondary" preset="border" size="sm" onClick={onArchive}>
            <Button.Icon icon={RiArchiveLine} />
            Archive
          </Button>
        </ActionBar.Item>
      </ActionBar.Actions>
    </ActionBar>
  );
}
