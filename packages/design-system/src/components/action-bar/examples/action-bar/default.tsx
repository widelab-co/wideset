/**
 * The playground's stage: the bar for four selected rows, its props set from the rail. The bar
 * is fixed to the screen; the docs stage and the Storybook canvas stand in for it.
 */
import {
  RiCloseLine,
  RiDeleteBin6Line,
  RiRefreshLine,
  RiSendPlaneLine,
  RiShareForwardLine,
} from '@remixicon/react';
import { ActionBar, type ActionBarProps, Button, IconButton } from '@wideset/react';

export default function ActionBarDefault(props: ActionBarProps) {
  return (
    <ActionBar isOpen {...props}>
      <ActionBar.Label>4 rows selected</ActionBar.Label>
      <ActionBar.Actions>
        <ActionBar.Item tooltip="Clear selection" asChild>
          <IconButton
            variant="secondary"
            preset="ghost"
            size="sm"
            icon={RiCloseLine}
            aria-label="Clear selection"
          />
        </ActionBar.Item>
        <ActionBar.Item asChild>
          <Button variant="secondary" size="sm">
            <Button.Icon icon={RiSendPlaneLine} />
            Publish
          </Button>
        </ActionBar.Item>
        <ActionBar.Item tooltip="Forward" asChild>
          <IconButton
            variant="secondary"
            size="sm"
            icon={RiShareForwardLine}
            aria-label="Forward"
          />
        </ActionBar.Item>
        <ActionBar.Item tooltip="Refresh" asChild>
          <IconButton variant="secondary" size="sm" icon={RiRefreshLine} aria-label="Refresh" />
        </ActionBar.Item>
        <ActionBar.Item tooltip="Delete" asChild>
          <IconButton
            variant="danger"
            preset="ghost"
            size="sm"
            icon={RiDeleteBin6Line}
            aria-label="Delete"
          />
        </ActionBar.Item>
      </ActionBar.Actions>
    </ActionBar>
  );
}
