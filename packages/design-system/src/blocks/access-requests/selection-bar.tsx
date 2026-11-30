import { RiCheckLine, RiCloseLine } from '@remixicon/react';
import { ActionBar, Button, IconButton, Tooltip } from '@wideset/react';
import { type RefObject, useLayoutEffect, useRef } from 'react';

import { ApprovePopup } from './approve-popup';
import type { Role } from './data';

/** Focuses `target`, or `fallback` when the target is gone or disabled because the list is empty. */
export function focusOr(target: HTMLElement | null, fallback: HTMLElement | null) {
  target?.focus();
  if (document.activeElement !== target) fallback?.focus();
}

/**
 * The answer for every selected request at once, floating over the page while anything is
 * selected. Approve asks for one role for all of them first, as in the row; Decline declines
 * at once, with Undo in its toast. When an action empties the selection, focus goes back to the
 * table's header checkbox instead of falling to the top of the page with the closing bar.
 */
export function SelectionBar({
  count,
  seatsUsed,
  returnFocusRef,
  fallbackFocusRef,
  onClear,
  onApprove,
  onDecline,
}: {
  count: number;
  seatsUsed: number;
  returnFocusRef: RefObject<HTMLElement | null>;
  /** Where focus goes when the list has nothing left to select: the page title. */
  fallbackFocusRef: RefObject<HTMLElement | null>;
  onClear: () => void;
  onApprove: (role: Role) => void;
  onDecline: () => void;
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
        <ApprovePopup
          title={count === 1 ? 'Approve 1 person' : `Approve ${count} people`}
          count={count}
          seatsUsed={seatsUsed}
          side="top"
          onApprove={onApprove}
          onCloseAutoFocus={returnFocusIfClosed}
        >
          <ActionBar.Item asChild>
            <Button variant="secondary" preset="border" size="sm">
              <Button.Icon icon={RiCheckLine} />
              Approve
            </Button>
          </ActionBar.Item>
        </ApprovePopup>
        <ActionBar.Item asChild>
          <Button variant="secondary" preset="border" size="sm" onClick={onDecline}>
            <Button.Icon icon={RiCloseLine} />
            Decline
          </Button>
        </ActionBar.Item>
      </ActionBar.Actions>
    </ActionBar>
  );
}
