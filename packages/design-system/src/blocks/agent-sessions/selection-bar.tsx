import { RiArchiveLine, RiCloseLine, RiStopCircleLine } from '@remixicon/react';
import { ActionBar, Button, IconButton, Tooltip } from '@wideset/react';
import { type RefObject, useLayoutEffect, useRef } from 'react';

type SelectionBarProps = {
  count: number;
  /** Whether any selected session is still at work or waiting: only those can be stopped. */
  canStop: boolean;
  /** Where focus goes when an action in the bar empties the selection and the bar closes. */
  returnFocusRef: RefObject<HTMLElement | null>;
  onClear: () => void;
  onStop: () => void;
  onArchive: () => void;
};

/**
 * The actions on the selected sessions, floating over the page while anything is selected: Stop
 * for the ones still at work, Archive to clear them from the list. Neither is filled. When an
 * action empties the selection, focus goes back to the table's header checkbox instead of
 * falling to the top of the page with the closing bar.
 */
export function SelectionBar({
  count,
  canStop,
  returnFocusRef,
  onClear,
  onStop,
  onArchive,
}: SelectionBarProps) {
  const barRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (count === 0 && barRef.current?.contains(document.activeElement)) {
      returnFocusRef.current?.focus();
    }
  }, [count, returnFocusRef]);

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
        <ActionBar.Item asChild disabled={!canStop}>
          <Button variant="secondary" preset="border" size="sm" onClick={onStop}>
            <Button.Icon icon={RiStopCircleLine} />
            Stop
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
